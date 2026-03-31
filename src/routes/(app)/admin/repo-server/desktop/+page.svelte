<script lang="ts">
  import { RotateCcw } from '@lucide/svelte';
  import type { ColumnDef, SortingState } from '@tanstack/table-core';
  import { getRepository, type Module } from '$lib/api/repoServerAdmin';
  import Container from '$lib/components/Container.svelte';
  import {
    CreateSortableColumnDef,
    NumberRenderer,
    RenderCell,
  } from '$lib/components/Table/ColumnUtils';
  import DataTable from '$lib/components/Table/DataTableTemplate.svelte';
  import { Button } from '$lib/components/ui/button';
  import { CardHeader, CardTitle } from '$lib/components/ui/card';
  import { renderComponent } from '$lib/components/ui/data-table';
  import { onMount } from 'svelte';
  import { toast } from 'svelte-sonner';
  import DataTableActions from './data-table-actions.svelte';
  import ModuleUpsertDialog from './dialog-module-upsert.svelte';

  interface ModuleRow {
    id: string;
    name: string;
    description: string;
    sourceUrl: string | null;
    versionCount: number;
  }

  const columns: ColumnDef<ModuleRow>[] = [
    CreateSortableColumnDef('id', 'ID', RenderCell),
    CreateSortableColumnDef('name', 'Name', RenderCell),
    CreateSortableColumnDef('description', 'Description', RenderCell),
    CreateSortableColumnDef('versionCount', 'Versions', NumberRenderer),
    {
      id: 'actions',
      cell: ({ row }) => {
        return renderComponent(DataTableActions, {
          module: row.original,
          onChange: fetchModules,
        });
      },
    },
  ];

  let data = $state<ModuleRow[]>([]);
  let sorting = $state<SortingState>([]);
  let addDialogOpen = $state<boolean>(false);

  function moduleToRow(id: string, mod: Module): ModuleRow {
    return {
      id,
      name: mod.name,
      description: mod.description,
      sourceUrl: mod.sourceUrl ?? null,
      versionCount: Object.keys(mod.versions).length,
    };
  }

  function fetchModules() {
    getRepository()
      .then((repo) => {
        data = Object.entries(repo.modules).map(([id, mod]) => moduleToRow(id, mod));
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to fetch modules'));
  }

  onMount(fetchModules);
</script>

<ModuleUpsertDialog bind:open={addDialogOpen} onSaved={fetchModules} />

<Container>
  <CardHeader class="w-full">
    <CardTitle class="flex items-center justify-between space-x-2 text-3xl">
      Desktop Modules
      <div class="flex gap-2">
        <Button onclick={() => (addDialogOpen = true)}>Add new</Button>
        <Button class="text-xl" onclick={fetchModules}>
          <RotateCcw />
          <span>Refresh</span>
        </Button>
      </div>
    </CardTitle>
  </CardHeader>
  <div class="grid w-full gap-6 p-6">
    <DataTable {data} {columns} {sorting} />
  </div>
</Container>
