<script lang="ts">
  import { deleteVersion, type FirmwareVersionSummary } from '$lib/api/repoServerAdmin';
  import Button from '$lib/components/ui/button/button.svelte';
  import * as Dialog from '$lib/components/ui/dialog';
  import { repoServerAdminState } from '$lib/state/repo-server-admin-state.svelte';
  import { toast } from 'svelte-sonner';

  interface Props {
    open: boolean;
    version: FirmwareVersionSummary;
    onDeleted: () => void;
  }

  let { open = $bindable<boolean>(), version, onDeleted }: Props = $props();

  function onSubmit() {
    deleteVersion(repoServerAdminState.token, version.version)
      .then(() => {
        onDeleted();
        toast.success(`Deleted firmware version ${version.version}`);
        open = false;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to delete version'))
      .finally(() => (open = false));
  }
</script>

<Dialog.Root bind:open={() => open, (o) => (open = o)}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>Delete firmware version</Dialog.Title>
      <Dialog.Description>
        Are you sure you want to delete version <strong>{version.version}</strong>
        ({version.channel})?<br />
        <strong>This action is irreversible.</strong>
      </Dialog.Description>
    </Dialog.Header>
    <Button variant="destructive" onclick={onSubmit}>Delete</Button>
  </Dialog.Content>
</Dialog.Root>
