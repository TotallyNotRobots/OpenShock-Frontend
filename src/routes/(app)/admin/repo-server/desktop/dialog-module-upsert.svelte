<script lang="ts">
  import { upsertModule } from '$lib/api/repoServerAdmin';
  import TextInput from '$lib/components/input/TextInput.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import { repoServerAdminState } from '$lib/state/repo-server-admin-state.svelte';
  import { toast } from 'svelte-sonner';

  interface Props {
    open: boolean;
    existing?: { id: string; name: string; description: string };
    onSaved: () => void;
  }

  let { open = $bindable<boolean>(), existing, onSaved }: Props = $props();

  let isEdit = $derived(!!existing);

  // svelte-ignore state_referenced_locally
  let moduleId = $state(existing?.id ?? '');
  // svelte-ignore state_referenced_locally
  let name = $state(existing?.name ?? '');
  // svelte-ignore state_referenced_locally
  let description = $state(existing?.description ?? '');

  let valid = $derived(moduleId.length > 0 && name.length > 0 && description.length > 0);

  function onSubmit() {
    upsertModule(repoServerAdminState.token, moduleId, { name, description })
      .then(() => {
        onSaved();
        toast.success(isEdit ? 'Module updated' : 'Module created');
        open = false;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to save module'))
      .finally(() => (open = false));
  }
</script>

<Dialog.Root bind:open={() => open, (o) => (open = o)}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{isEdit ? 'Edit' : 'Add'} desktop module</Dialog.Title>
      <Dialog.Description>
        {isEdit ? 'Update the module details.' : 'Create a new desktop module.'}
      </Dialog.Description>
    </Dialog.Header>
    <TextInput label="Module ID" bind:value={moduleId} />
    <TextInput label="Name" bind:value={name} />
    <TextInput label="Description" bind:value={description} />
    <Button onclick={onSubmit} disabled={!valid}>{isEdit ? 'Save' : 'Create'}</Button>
  </Dialog.Content>
</Dialog.Root>
