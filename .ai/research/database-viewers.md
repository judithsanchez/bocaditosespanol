---
status: complete
last_checked: 2026-12-04
---

# Viewing transient preparation versus database rows

User requested both a disposable song inspector and database-viewer guidance. Related [task](../tasks/song-inspector.md), [inspector guide](../../tools/song-inspector/README.md).

The replacement dictionary/Prisma database is not populated. Current song source, occurrence spans, annotations and analysis handoffs are transient; a database viewer cannot expose records that were never persisted. The inspector uses the actual coordinator and an explicit empty dictionary snapshot. It does not claim the retained historical JSON is migrated evidence.

Checked official documentation on 2026-12-04:

- [DBeaver Community](https://dbeaver.io/): free relational-database explorer with SQL and data editing. [Diagrams](https://dbeaver.com/docs/dbeaver/ER-Diagrams/) expose schema relationships. Recommended for future row/SQL/relationship exploration once PostgreSQL exists; relationship diagrams are distinct from processing-result charts.
- [Prisma Studio](https://www.prisma.io/docs/studio): browser row viewer/editor for PostgreSQL, MySQL and SQLite. Needs a database connection. Current documentation distinguishes which CLI version ships Studio; verify the selected project's CLI before installing/running it.

No viewer, database server, schema migration or database connection was installed/configured. A source-bearing inspection database would conflict with the current retention boundary. Production retrieval, linguistic analysis and persistent dictionary integration remain separate work. This is a tool-fit recommendation, not an executed compatibility test against the future database.
