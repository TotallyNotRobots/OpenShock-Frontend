<script lang="ts">
  import { discontinueBoard, type FirmwareBoardDto } from '$lib/api/repoServerAdmin';
  import Button from '$lib/components/ui/button/button.svelte';
  import * as Dialog from '$lib/components/ui/dialog';
  import { repoServerAdminState } from '$lib/state/repo-server-admin-state.svelte';
  import { toast } from 'svelte-sonner';

  interface Props {
    open: boolean;
    board: FirmwareBoardDto;
    onConfirmed: () => void;
  }

  let { open = $bindable<boolean>(), board, onConfirmed }: Props = $props();

  function onSubmit() {
    discontinueBoard(repoServerAdminState.token, board.id)
      .then(() => {
        onConfirmed();
        toast.success(`Board ${board.name} marked as discontinued`);
        open = false;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to discontinue board'))
      .finally(() => (open = false));
  }
</script>

<Dialog.Root bind:open={() => open, (o) => (open = o)}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>Discontinue board</Dialog.Title>
      <Dialog.Description>
        Are you sure you want to mark <strong>{board.name}</strong> ({board.id}) as discontinued?
      </Dialog.Description>
    </Dialog.Header>
    <Button variant="destructive" onclick={onSubmit}>Discontinue</Button>
  </Dialog.Content>
</Dialog.Root>
