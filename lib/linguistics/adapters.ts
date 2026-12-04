import {createReadStream} from 'node:fs';
import {StringDecoder} from 'node:string_decoder';
import {createHash} from 'node:crypto';
import {normalizeComponent, type MorphComponent} from './grammar';
import {lexicalKey, type Grammar} from '../contracts/domain';
import {lemmaKey, type ToolAnalysis, type ToolResult, type LemmaReference, type LemmaParadigm, type UnimorphLookup} from '../contracts/morphology-contracts';
export {lemmaKey} from '../contracts/morphology-contracts';
export type {ToolAnalysis, ToolResult, LemmaReference, LemmaParadigm, ParadigmForm, UnimorphLookup} from '../contracts/morphology-contracts';

export const UNIMORPH_REVISION='b9655efb0e5ce0f99809badaa7f4e93017ab8430';
export const UNIMORPH_SHA256='7a165d4b44eb078d23964f3eee3813f5140c5df0ffab0143c806c562e67f8771';
export const toolResult=(tool:ToolResult['tool'],state:ToolResult['state'],extra:Partial<ToolResult>={}):ToolResult=>({tool,
	version:tool==='APERTIUM'?'public-beta-unpinned':UNIMORPH_REVISION,state,retrievedAt:new Date().toISOString(),analyses:[],unmappedAnalyses:[],...extra});

export function parseApertium(forms:string[], payload:unknown):Map<string,ToolResult> {
	const output=new Map<string,ToolResult>();
	if(!Array.isArray(payload)||payload.length!==forms.length)throw new Error('INVALID_ANALYZER_COVERAGE');
	payload.forEach((row,index)=>{
		const form=forms[index];
		if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||typeof row[1]!=='string'||lexicalKey(row[1])!==lexicalKey(form))throw new Error('INVALID_ANALYZER_COVERAGE');
		const [surface,...readings]=row[0].split('/');
		if(lexicalKey(surface)!==lexicalKey(form)||!readings.length)throw new Error('INVALID_ANALYZER_SURFACE');
		const analyses:ToolAnalysis[]=[],unmappedAnalyses:string[]=[];
		for(const native of readings){
			if(native.startsWith('*'))continue;
			const components:MorphComponent[]=[];
			for(const unit of native.split('+')){
				const match=unit.match(/^([^<>]+)((?:<[^<>]+>)+)$/u);
				if(!match){components.length=0;break;}
				const component=normalizeComponent(match[1],Array.from(match[2].matchAll(/<([^<>]+)>/gu),m=>m[1]),'APERTIUM');
				if(!component){components.length=0;break;}
				components.push(component);
			}
			if(components.length)analyses.push({components,native});else unmappedAnalyses.push(native);
		}
		output.set(form,toolResult('APERTIUM',analyses.length?'ANALYZED':unmappedAnalyses.length?'UNSUPPORTED':'UNKNOWN',{analyses,unmappedAnalyses}));
	});return output;
}

export function parseUnimorphRow(line:string):{form:string;analysis:ToolAnalysis|null;native:string}|null {
	const parts=line.split('\t');if(parts.length!==3)return null;
	const [lemma,form,native]=parts;
	if(!lemma.trim()||!form.trim()||!native.trim())return null;
	const component=normalizeComponent(lemma,native.split(';'),'UNIMORPH');
	return {form:lexicalKey(form),analysis:component?{components:[component],native:`${lemma}\t${native}`}:null,native:`${lemma}\t${native}`};
}

export function emptyParadigm(ref:LemmaReference):LemmaParadigm {
	return {...ref,key:lemmaKey(ref),tool:'UNIMORPH',version:UNIMORPH_REVISION,retrievedAt:new Date().toISOString(),
		state:['NOUN','VERB','ADJECTIVE'].includes(ref.partOfSpeech)?'MISSING':'UNSUPPORTED_POS',forms:[],ignoredDatasetRows:0};
}

/** Read source-free public data; reject all results if the pinned file is incomplete or altered. */
async function scanUnimorph(path:string,consume:(columns:string[])=>void,expectedHash:string):Promise<number> {
	const hash=createHash('sha256'),decoder=new StringDecoder('utf8'),stream=createReadStream(path);
	let pending='',ignored=0;
	const line=(text:string)=>{
		if(!text)return;
		const columns=text.replace(/\r$/u,'').split('\t');
		if(columns.length!==3||columns.some(c=>!c.trim())){ignored++;return;}
		consume(columns);
	};
	try {
		for await(const chunk of stream){
			hash.update(chunk);pending+=decoder.write(chunk as Buffer);
			const lines=pending.split('\n');pending=lines.pop()!;
			for(const text of lines)line(text);
		}
		line(pending+decoder.end());
		if(hash.digest('hex')!==expectedHash)throw new Error('DATASET_CHECKSUM_MISMATCH');
		return ignored;
	}finally{stream.destroy();}
}

/** Apertium lemmas first; reverse lookup only for forms without an Apertium reading.
 * A second local pass expands newly discovered fallback lemmas, including earlier file rows.
 * expectedHash is injectable for synthetic fixture tests; runtime always uses the pinned default.
 */
export async function lookupUnimorph(lemmas:LemmaReference[],fallbackForms:string[],path:string,expectedHash=UNIMORPH_SHA256):Promise<UnimorphLookup> {
	const paradigms=new Map(lemmas.map(ref=>[lemmaKey(ref),emptyParadigm(ref)]));
	const fallback=new Map(fallbackForms.map(f=>[f,toolResult('UNIMORPH','UNKNOWN')]));
	const requested=new Set([...paradigms.values()].filter(p=>p.state!=='UNSUPPORTED_POS').map(p=>p.key));
	if(!requested.size&&!fallback.size)return {fallback,paradigms,scans:0};
	const posMap:Record<string,Grammar['partOfSpeech']>={N:'NOUN',V:'VERB',ADJ:'ADJECTIVE'};
	const addForm=(p:LemmaParadigm,columns:string[],row:ReturnType<typeof parseUnimorphRow>)=>{
		if(!row)return;
		let form=p.forms.find(f=>f.form===columns[1]);
		if(!form){form={form:columns[1],analyses:[],unmappedAnalyses:[]};p.forms.push(form);}
		if(row.analysis){if(!form.analyses.some(a=>a.native===row.analysis!.native))form.analyses.push(row.analysis);}
		else if(!form.unmappedAnalyses.includes(row.native))form.unmappedAnalyses.push(row.native);
		p.state='AVAILABLE';
	};
	const collect=(columns:string[],keys:Set<string>)=>{
		const pos=posMap[columns[2].split(';')[0]];
		if(!pos)return;
		const key=lemmaKey({lemma:columns[0],partOfSpeech:pos});
		if(keys.has(key))addForm(paradigms.get(key)!,columns,parseUnimorphRow(columns.join('\t')));
	};
	const discovered=new Map<string,LemmaReference>();
	const ignored=await scanUnimorph(path,columns=>{
		collect(columns,requested);
		const result=fallback.get(lexicalKey(columns[1]));if(!result)return;
		const row=parseUnimorphRow(columns.join('\t'))!;
		if(row.analysis){
			result.analyses.push(row.analysis);result.state='ANALYZED';
			for(const c of row.analysis.components){const ref={lemma:c.lemma,partOfSpeech:c.grammar.partOfSpeech};if(!paradigms.has(lemmaKey(ref)))discovered.set(lemmaKey(ref),ref);}
		}else{result.unmappedAnalyses.push(row.native);if(result.state!=='ANALYZED')result.state='UNSUPPORTED';}
	},expectedHash);
	let scans=1;
	if(discovered.size){
		for(const [key,ref]of discovered)paradigms.set(key,emptyParadigm(ref));
		const keys=new Set(discovered.keys());
		await scanUnimorph(path,columns=>collect(columns,keys),expectedHash);scans++;
	}
	for(const p of paradigms.values()){
		p.ignoredDatasetRows=ignored;
		p.forms.sort((a,b)=>a.form.localeCompare(b.form,'es'));
	}
	for(const result of fallback.values())result.ignoredDatasetRows=ignored;
	return {fallback,paradigms,scans};
}

/** Public beta: only sorted standalone forms, never sentence context or occurrence IDs. */
export async function lookupApertium(forms:string[],fetcher:typeof fetch=fetch):Promise<Map<string,ToolResult>> {
	const url=new URL('https://beta.apertium.org/apy/analyze');
	url.search=new URLSearchParams({lang:'spa',modes:'morph',q:forms.join('\n.\n')}).toString();
	const response=await fetcher(url,{signal:AbortSignal.timeout(15000),redirect:'error'});
	if(!response.ok)throw new Error('ANALYZER_UNAVAILABLE');
	const body=await response.text();if(body.length>1_000_000)throw new Error('ANALYZER_RESPONSE_TOO_LARGE');
	const rows:unknown=JSON.parse(body);
	if(!Array.isArray(rows)||rows.length!==forms.length*2-1)throw new Error('INVALID_ANALYZER_COVERAGE');
	for(let i=1;i<rows.length;i+=2){
		const row=rows[i];
		if(!Array.isArray(row)||row.length!==2||!['./*.','./.<sent>'].includes(row[0])||typeof row[1]!=='string'||row[1].trim()!=='.')throw new Error('INVALID_ANALYZER_SEPARATOR');
	}
	return parseApertium(forms,rows.filter((_,i)=>i%2===0));
}
