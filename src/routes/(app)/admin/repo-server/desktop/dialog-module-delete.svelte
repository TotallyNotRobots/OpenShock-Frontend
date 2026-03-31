<script lang="ts">
  import { deleteModule } from '$lib/api/repoServerAdmin';
  import Button from '$lib/components/ui/button/button.svelte';
  import * as Dialog from '$lib/components/ui/dialog';
  import { repoServerAdminState } from '$lib/state/repo-server-admin-state.svelte';
  import { toast } from 'svelte-sonner';

  interface Props {
    open: boolean;
    module: { id: string; name: string };
    onDeleted: () => void;
  }

  let { open = $bindable<boolean>(), module, onDeleted }: Props = $props();

  function onSubmit() {
    deleteModule(repoServerAdminState.token, module.id)
      .then(() => {
        onDeleted();
        toast.success(`Deleted module ${module.name}`);
        open = false;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to delete module'))
      .finally(() => (open = false));
  }
</script>

<Dialog.Root bind:open={() => open, (o) => (open = o)}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>Delete module</Dialog.Title>
      <Dialog.Description>
        Are you sure you want to delete <strong>{module.name}</strong> ({module.id})?<br />
        <strong>This action is irreversible.</strong>
      </Dialog.Description>
    </Dialog.Header>
    <Button variant="destructive" onclick={onSubmit}>Delete</Button>
  </Dialog.Content>
</Dialog.Root>
