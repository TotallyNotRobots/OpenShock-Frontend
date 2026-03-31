<script lang="ts">
  import {
    listChips,
    upsertBoard,
    type FirmwareBoardDto,
    type FirmwareChipDto,
  } from '$lib/api/repoServerAdmin';
  import TextInput from '$lib/components/input/TextInput.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import * as Select from '$lib/components/ui/select';
  import { repoServerAdminState } from '$lib/state/repo-server-admin-state.svelte';
  import { toast } from 'svelte-sonner';

  interface Props {
    open: boolean;
    existing?: FirmwareBoardDto;
    onSaved: () => void;
  }

  let { open = $bindable<boolean>(), existing, onSaved }: Props = $props();

  let isEdit = $derived(!!existing);

  // svelte-ignore state_referenced_locally
  let boardId = $state(existing?.id ?? '');
  // svelte-ignore state_referenced_locally
  let name = $state(existing?.name ?? '');
  // svelte-ignore state_referenced_locally
  let chipId = $state(existing?.chipId ?? '');

  let chips = $state<FirmwareChipDto[]>([]);
  let chipOptions = $derived(chips.map((c) => ({ value: c.id, label: `${c.name} (${c.id})` })));
  let chipTriggerLabel = $derived(
    chipOptions.find((c) => c.value === chipId)?.label ?? 'Select chip'
  );

  let valid = $derived(boardId.length > 0 && name.length > 0 && chipId.length > 0);

  $effect(() => {
    if (open) {
      listChips()
        .then((res) => (chips = res))
        .catch(() => toast.error('Failed to load chips'));
    }
  });

  function onSubmit() {
    upsertBoard(repoServerAdminState.token, boardId, { name, chipId })
      .then(() => {
        onSaved();
        toast.success(isEdit ? 'Board updated' : 'Board created');
        open = false;
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to save board'))
      .finally(() => (open = false));
  }
</script>

<Dialog.Root bind:open={() => open, (o) => (open = o)}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{isEdit ? 'Edit' : 'Add'} firmware board</Dialog.Title>
      <Dialog.Description>
        {isEdit ? 'Update the board configuration.' : 'Create a new firmware board.'}
      </Dialog.Description>
    </Dialog.Header>
    <TextInput label="Board ID" bind:value={boardId} />
    <TextInput label="Name" bind:value={name} />
    <Select.Root type="single" name="chipId" bind:value={chipId}>
      <Select.Trigger class="w-full">{chipTriggerLabel}</Select.Trigger>
      <Select.Content>
        <Select.Group>
          <Select.Label>Chip</Select.Label>
          {#each chipOptions as chip (chip.value)}
            <Select.Item value={chip.value} label={chip.label}>{chip.label}</Select.Item>
          {/each}
        </Select.Group>
      </Select.Content>
    </Select.Root>
    <Button onclick={onSubmit} disabled={!valid}>{isEdit ? 'Save' : 'Create'}</Button>
  </Dialog.Content>
</Dialog.Root>
