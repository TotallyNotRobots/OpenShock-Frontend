<script lang="ts">
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import type { FirmwareBoardDto } from '$lib/api/repoServerAdmin';
  import { Button } from '$lib/components/ui/button';
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
  import { toast } from 'svelte-sonner';
  import BoardDeleteDialog from './dialog-board-delete.svelte';
  import BoardDiscontinueDialog from './dialog-board-discontinue.svelte';
  import BoardUpsertDialog from './dialog-board-upsert.svelte';

  interface Props {
    board: FirmwareBoardDto;
    onChange: () => void;
  }

  let { board, onChange }: Props = $props();

  let editDialogOpen = $state<boolean>(false);
  let discontinueDialogOpen = $state<boolean>(false);
  let deleteDialogOpen = $state<boolean>(false);

  function copyId() {
    navigator.clipboard.writeText(board.id);
    toast.success('ID copied to clipboard');
  }
</script>

<BoardUpsertDialog bind:open={editDialogOpen} existing={board} onSaved={onChange} />
<BoardDiscontinueDialog bind:open={discontinueDialogOpen} {board} onConfirmed={onChange} />
<BoardDeleteDialog bind:open={deleteDialogOpen} {board} onDeleted={onChange} />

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
    {#if !board.discontinued}
      <DropdownMenu.Item onclick={() => (discontinueDialogOpen = true)}>
        Discontinue
      </DropdownMenu.Item>
    {/if}
    <DropdownMenu.Item onclick={() => (deleteDialogOpen = true)}>Delete</DropdownMenu.Item>
  </DropdownMenu.Content>
</DropdownMenu.Root>
