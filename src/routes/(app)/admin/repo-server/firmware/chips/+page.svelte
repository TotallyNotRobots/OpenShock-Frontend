<script lang="ts">
  import { RotateCcw } from '@lucide/svelte';
  import type { ColumnDef, SortingState } from '@tanstack/table-core';
  import { listChips, type FirmwareChipDto } from '$lib/api/repoServerAdmin';
  import { CreateSortableColumnDef, RenderCell } from '$lib/components/Table/ColumnUtils';
  import DataTable from '$lib/components/Table/DataTableTemplate.svelte';
  import { Button } from '$lib/components/ui/button';
  import { renderComponent } from '$lib/components/ui/data-table';
  import { onMount } from 'svelte';
  import { toast } from 'svelte-sonner';
  import DataTableActions from './data-table-actions.svelte';
  import ChipUpsertDialog from './dialog-chip-upsert.svelte';

  const columns: ColumnDef<FirmwareChipDto>[] = [
    CreateSortableColumnDef('id', 'ID', RenderCell),
    CreateSortableColumnDef('name', 'Name', RenderCell),
    CreateSortableColumnDef('architecture', 'Architecture', (value) =>
      RenderCell(value ?? '')
    ),
    {
      id: 'actions',
      cell: ({ row }) => {
        return renderComponent(DataTableActions, {
          chip: row.original,
          onChange: fetchChips,
        });
      },
    },
  ];

  let data = $state<FirmwareChipDto[]>([]);
  let sorting = $state<SortingState>([]);
  let addDialogOpen = $state<boolean>(false);

  function fetchChips() {
    listChips()
      .then((res) => {
        data = res;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to fetch chips'));
  }

  onMount(fetchChips);
</script>

<ChipUpsertDialog bind:open={addDialogOpen} onSaved={fetchChips} />

<div class="flex items-center justify-between">
  <h3 class="text-xl font-semibold">Chips</h3>
  <div class="flex gap-2">
    <Button onclick={() => (addDialogOpen = true)}>Add new</Button>
    <Button class="text-xl" onclick={fetchChips}>
      <RotateCcw />
      <span>Refresh</span>
    </Button>
  </div>
</div>
<DataTable {data} {columns} {sorting} />
