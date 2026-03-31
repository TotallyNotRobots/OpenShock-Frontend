<script lang="ts">
  import { RotateCcw } from '@lucide/svelte';
  import type { ColumnDef, SortingState } from '@tanstack/table-core';
  import { listBoards, type FirmwareBoardDto } from '$lib/api/repoServerAdmin';
  import {
    CreateSortableColumnDef,
    RenderCell,
    RenderGreenCell,
    RenderRedCell,
  } from '$lib/components/Table/ColumnUtils';
  import DataTable from '$lib/components/Table/DataTableTemplate.svelte';
  import { Button } from '$lib/components/ui/button';
  import { renderComponent } from '$lib/components/ui/data-table';
  import { onMount } from 'svelte';
  import { toast } from 'svelte-sonner';
  import DataTableActions from './data-table-actions.svelte';
  import BoardUpsertDialog from './dialog-board-upsert.svelte';

  const columns: ColumnDef<FirmwareBoardDto>[] = [
    CreateSortableColumnDef('id', 'ID', RenderCell),
    CreateSortableColumnDef('name', 'Name', RenderCell),
    CreateSortableColumnDef('chipId', 'Chip ID', RenderCell),
    CreateSortableColumnDef('chipName', 'Chip Name', RenderCell),
    CreateSortableColumnDef('discontinued', 'Status', (value) =>
      value ? RenderRedCell('Discontinued') : RenderGreenCell('Active')
    ),
    {
      id: 'actions',
      cell: ({ row }) => {
        return renderComponent(DataTableActions, {
          board: row.original,
          onChange: fetchBoards,
        });
      },
    },
  ];

  let data = $state<FirmwareBoardDto[]>([]);
  let sorting = $state<SortingState>([]);
  let addDialogOpen = $state<boolean>(false);

  function fetchBoards() {
    listBoards(undefined, true)
      .then((res) => {
        data = res;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to fetch boards'));
  }

  onMount(fetchBoards);
</script>

<BoardUpsertDialog bind:open={addDialogOpen} onSaved={fetchBoards} />

<div class="flex items-center justify-between">
  <h3 class="text-xl font-semibold">Boards</h3>
  <div class="flex gap-2">
    <Button onclick={() => (addDialogOpen = true)}>Add new</Button>
    <Button class="text-xl" onclick={fetchBoards}>
      <RotateCcw />
      <span>Refresh</span>
    </Button>
  </div>
</div>
<DataTable {data} {columns} {sorting} />
