export const GRID_SIGNAL = {
  name: 'GridSignal',
  status: 'Architecture Case Study',
  description: 'A data platform design for comparing regional electricity demand, day-ahead forecasts, and the generation mix using hourly EIA-930 data.',
  stack: ['Python', 'Airflow', 'Parquet', 'dbt', 'PostgreSQL', 'FastAPI'],
  stages: [
    { name: 'Ingest', detail: 'Airflow fetches EIA-930 data and keeps timestamped raw snapshots in Parquet for replay.' },
    { name: 'Model', detail: 'dbt builds hourly PostgreSQL tables keyed by balancing authority, UTC hour, and metric. Generation also uses fuel type.' },
    { name: 'Validate', detail: 'Flag missing hours and duplicate records. Reprocess recent partitions to capture source revisions without duplicating rows.' },
    { name: 'Serve', detail: 'FastAPI exposes regional demand, forecast error, and fuel mix from the validated tables.' },
  ],
};

export const SUPABASE_BACKUP = {
  name: 'Supabase Backup Manager',
  status: 'Open-Source Learning Project',
  description: 'A Node.js toolkit for learning how to back up and restore Supabase projects across database tables, Auth users, and Storage files.',
  stack: ['Node.js', 'Supabase', 'PostgreSQL', 'GitHub Actions'],
  highlights: [
    'Packages table data, Auth user records, and Storage files into a compressed, encrypted archive.',
    'Supports table and bucket discovery, exclusions, and a manually triggered GitHub Actions workflow.',
    'Remaps Auth UUIDs in common fields during a restore to a different Supabase project.',
  ],
  repo: 'https://github.com/Yashdafade/Supabase-Backup-Manager',
};
