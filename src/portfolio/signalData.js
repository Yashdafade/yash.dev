export const originalReading = 18420;
export const revisedReading = 19060;
export const demandCorrection = revisedReading - originalReading;
export const formatDemand = new Intl.NumberFormat('en-US');

export const phases = [
  {
    name: 'Ingest',
    stack: 'Airflow / Parquet',
    title: 'Keep both snapshots',
    detail: 'A grid operator revises its demand reading for the same hour. Airflow lands the new record in a separate Parquet snapshot so the earlier value can still be replayed.',
    artifact: 'Two observations · one region and hour',
  },
  {
    name: 'Validate',
    stack: 'dbt checks',
    title: 'Pick the latest valid reading',
    detail: 'The pipeline checks the region, UTC hour, and reported demand. It ranks valid observations by arrival time before passing one forward.',
    artifact: 'Latest valid snapshot selected',
  },
  {
    name: 'Model',
    stack: 'PostgreSQL',
    title: 'Update the existing row',
    detail: 'Region and UTC hour identify the same row across revisions. An upsert replaces the value, so replaying the snapshot again keeps the row count at one.',
    artifact: 'PJM × 18:00 UTC · one row updated',
  },
  {
    name: 'Serve',
    stack: 'FastAPI',
    title: 'Publish the corrected answer',
    detail: 'FastAPI reads the warehouse row. Consumers see the corrected demand for the same hour.',
    artifact: '19,060 MWh published',
  },
];

export const illustrativeCurve = [29, 25, 22, 19, 22, 27, 42, 52, 63, 67, 71, 70, 72, 74, 75, 78, 84, 89, 82, 72, 62, 53, 44, 36];
