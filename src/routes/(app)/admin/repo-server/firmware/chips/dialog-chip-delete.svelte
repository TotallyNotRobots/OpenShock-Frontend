<script lang="ts">
  import { deleteChip, type FirmwareChipDto } from '$lib/api/repoServerAdmin';
  import Button from '$lib/components/ui/button/button.svelte';
  import * as Dialog from '$lib/components/ui/dialog';
  import { repoServerAdminState } from '$lib/state/repo-server-admin-state.svelte';
  import { toast } from 'svelte-sonner';

  interface Props {
    open: boolean;
    chip: FirmwareChipDto;
    onDeleted: () => void;
  }

  let { open = $bindable<boolean>(), chip, onDeleted }: Props = $props();

  function onSubmit() {
    deleteChip(repoServerAdminState.token, chip.id)
      .then(() => {
        onDeleted();
        toast.success(`Deleted chip ${chip.name}`);
        open = false;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to delete chip'))
      .finally(() => (open = false));
  }
</script>

<Dialog.Root bind:open={() => open, (o) => (open = o)}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>Delete chip</Dialog.Title>
      <Dialog.Description>
        Are you sure you want to delete <strong>{chip.name}</strong> ({chip.id})?<br />
        <strong>This action is irreversible.</strong>
      </Dialog.Description>
    </Dialog.Header>
    <Button variant="destructive" onclick={onSubmit}>Delete</Button>
  </Dialog.Content>
</Dialog.Root>
