<script lang="ts">
  import { RotateCcw } from '@lucide/svelte';
  import type { ColumnDef, SortingState } from '@tanstack/table-core';
  import { listVersions, type FirmwareVersionSummary } from '$lib/api/repoServerAdmin';
  import {
    CreateSortableColumnDef,
    RenderCell,
    RenderCellWithTooltip,
  } from '$lib/components/Table/ColumnUtils';
  import DataTable from '$lib/components/Table/DataTableTemplate.svelte';
  import { Button } from '$lib/components/ui/button';
  import { renderComponent } from '$lib/components/ui/data-table';
  import { onMount } from 'svelte';
  import { toast } from 'svelte-sonner';
  import DataTableActions from './data-table-actions.svelte';

  const columns: ColumnDef<FirmwareVersionSummary>[] = [
    CreateSortableColumnDef('version', 'Version', RenderCell),
    CreateSortableColumnDef('channel', 'Channel', RenderCell),
    CreateSortableColumnDef('releaseDate', 'Release Date', (value) => {
      const date = new Date(value);
      return RenderCellWithTooltip(date.toLocaleString(), date.toString());
    }),
    {
      id: 'actions',
      cell: ({ row }) => {
        return renderComponent(DataTableActions, {
          version: row.original,
          onChange: fetchVersions,
        });
      },
    },
  ];

  let data = $state<FirmwareVersionSummary[]>([]);
  let sorting = $state<SortingState>([]);

  function fetchVersions() {
    listVersions()
      .then((res) => {
        data = res;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to fetch versions'));
  }

  onMount(fetchVersions);
</script>

<div class="flex items-center justify-between">
  <h3 class="text-xl font-semibold">Versions</h3>
  <Button class="text-xl" onclick={fetchVersions}>
    <RotateCcw />
    <span>Refresh</span>
  </Button>
</div>
<DataTable {data} {columns} {sorting} />
