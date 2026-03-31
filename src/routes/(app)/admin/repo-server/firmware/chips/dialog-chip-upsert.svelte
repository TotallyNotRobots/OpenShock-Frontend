<script lang="ts">
  import { upsertChip, type FirmwareChipDto } from '$lib/api/repoServerAdmin';
  import TextInput from '$lib/components/input/TextInput.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import { repoServerAdminState } from '$lib/state/repo-server-admin-state.svelte';
  import { toast } from 'svelte-sonner';

  interface Props {
    open: boolean;
    existing?: FirmwareChipDto;
    onSaved: () => void;
  }

  let { open = $bindable<boolean>(), existing, onSaved }: Props = $props();

  let isEdit = $derived(!!existing);

  // svelte-ignore state_referenced_locally
  let chipId = $state(existing?.id ?? '');
  // svelte-ignore state_referenced_locally
  let name = $state(existing?.name ?? '');
  // svelte-ignore state_referenced_locally
  let architecture = $state(existing?.architecture ?? '');

  let valid = $derived(chipId.length > 0 && name.length > 0);

  function onSubmit() {
    upsertChip(repoServerAdminState.token, chipId, {
      name,
      architecture: architecture || undefined,
    })
      .then(() => {
        onSaved();
        toast.success(isEdit ? 'Chip updated' : 'Chip created');
        open = false;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to save chip'))
      .finally(() => (open = false));
  }
</script>

<Dialog.Root bind:open={() => open, (o) => (open = o)}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{isEdit ? 'Edit' : 'Add'} firmware chip</Dialog.Title>
      <Dialog.Description>
        {isEdit ? 'Update the chip configuration.' : 'Create a new firmware chip.'}
      </Dialog.Description>
    </Dialog.Header>
    <TextInput label="Chip ID" bind:value={chipId} />
    <TextInput label="Name" bind:value={name} />
    <TextInput label="Architecture" placeholder="Optional" bind:value={architecture} />
    <Button onclick={onSubmit} disabled={!valid}>{isEdit ? 'Save' : 'Create'}</Button>
  </Dialog.Content>
</Dialog.Root>
