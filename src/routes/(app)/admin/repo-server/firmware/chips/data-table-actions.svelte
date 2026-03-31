<script lang="ts">
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import type { FirmwareChipDto } from '$lib/api/repoServerAdmin';
  import { Button } from '$lib/components/ui/button';
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
  import { toast } from 'svelte-sonner';
  import ChipDeleteDialog from './dialog-chip-delete.svelte';
  import ChipUpsertDialog from './dialog-chip-upsert.svelte';

  interface Props {
    chip: FirmwareChipDto;
    onChange: () => void;
  }

  let { chip, onChange }: Props = $props();

  let editDialogOpen = $state<boolean>(false);
  let deleteDialogOpen = $state<boolean>(false);

  function copyId() {
    navigator.clipboard.writeText(chip.id);
    toast.success('ID copied to clipboard');
  }
</script>

<ChipUpsertDialog bind:open={editDialogOpen} existing={chip} onSaved={onChange} />
<ChipDeleteDialog bind:open={deleteDialogOpen} {chip} onDeleted={onChange} />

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
