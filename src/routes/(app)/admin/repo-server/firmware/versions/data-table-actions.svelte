<script lang="ts">
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import type { FirmwareVersionSummary } from '$lib/api/repoServerAdmin';
  import { Button } from '$lib/components/ui/button';
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
  import { toast } from 'svelte-sonner';
  import VersionDeleteDialog from './dialog-version-delete.svelte';

  interface Props {
    version: FirmwareVersionSummary;
    onChange: () => void;
  }

  let { version, onChange }: Props = $props();

  let deleteDialogOpen = $state<boolean>(false);

  function copyVersion() {
    navigator.clipboard.writeText(version.version);
    toast.success('Version copied to clipboard');
  }
</script>

<VersionDeleteDialog bind:open={deleteDialogOpen} {version} onDeleted={onChange} />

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
    <DropdownMenu.Item onclick={copyVersion}>Copy Version</DropdownMenu.Item>
    <DropdownMenu.Item onclick={() => (deleteDialogOpen = true)}>Delete</DropdownMenu.Item>
  </DropdownMenu.Content>
</DropdownMenu.Root>
