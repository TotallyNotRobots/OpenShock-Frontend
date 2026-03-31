<script lang="ts">
  import { deleteBoard, type FirmwareBoardDto } from '$lib/api/repoServerAdmin';
  import Button from '$lib/components/ui/button/button.svelte';
  import * as Dialog from '$lib/components/ui/dialog';
  import { repoServerAdminState } from '$lib/state/repo-server-admin-state.svelte';
  import { toast } from 'svelte-sonner';

  interface Props {
    open: boolean;
    board: FirmwareBoardDto;
    onDeleted: () => void;
  }

  let { open = $bindable<boolean>(), board, onDeleted }: Props = $props();

  function onSubmit() {
    deleteBoard(repoServerAdminState.token, board.id)
      .then(() => {
        onDeleted();
        toast.success(`Deleted board ${board.name}`);
        open = false;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to delete board'))
      .finally(() => (open = false));
  }
</script>

<Dialog.Root bind:open={() => open, (o) => (open = o)}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>Delete board</Dialog.Title>
      <Dialog.Description>
        Are you sure you want to delete <strong>{board.name}</strong> ({board.id})?<br />
        <strong>This action is irreversible.</strong>
      </Dialog.Description>
    </Dialog.Header>
    <Button variant="destructive" onclick={onSubmit}>Delete</Button>
  </Dialog.Content>
</Dialog.Root>
