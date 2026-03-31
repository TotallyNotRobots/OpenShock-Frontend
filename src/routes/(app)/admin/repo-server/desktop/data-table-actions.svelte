<script lang="ts">
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import { Button } from '$lib/components/ui/button';
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
  import { toast } from 'svelte-sonner';
  import ModuleDeleteDialog from './dialog-module-delete.svelte';
  import ModuleUpsertDialog from './dialog-module-upsert.svelte';

  interface ModuleRow {
    id: string;
    name: string;
    description: string;
    sourceUrl: string | null;
    versionCount: number;
  }

  interface Props {
    module: ModuleRow;
    onChange: () => void;
  }

  let { module, onChange }: Props = $props();

  let editDialogOpen = $state<boolean>(false);
  let deleteDialogOpen = $state<boolean>(false);

  function copyId() {
    navigator.clipboard.writeText(module.id);
    toast.success('ID copied to clipboard');
  }
</script>

<ModuleUpsertDialog
  bind:open={editDialogOpen}
  existing={{ id: module.id, name: module.name, description: module.description }}
  onSaved={onChange}
/>
<ModuleDeleteDialog bind:open={deleteDialogOpen} {module} onDeleted={onChange} />

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Button {...props} variant="ghost" size="icon" class="relative size-8 p-0">
        <span class="sr-only">Open menu</span>
        <Ellipsis class="size-4" />
      </Button>
    {/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Content>
    <DropdownMenu.Item onclick={copyId}>Copy ID</DropdownMenu.Item>
    <DropdownMenu.Item onclick={() => (editDialogOpen = true)}>Edit</DropdownMenu.Item>
    <DropdownMenu.Item onclick={() => (deleteDialogOpen = true)}>Delete</DropdownMenu.Item>
  </DropdownMenu.Content>
</DropdownMenu.Root>
