<script lang="ts">
  import { PUBLIC_REPO_SERVER_ADMIN_ENABLED } from '$env/static/public';
  import { resolve } from '$app/paths';
  import TextInput from '$lib/components/input/TextInput.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import { repoServerAdminState } from '$lib/state/repo-server-admin-state.svelte';
  import type { Snippet } from 'svelte';

  interface Props {
    children?: Snippet;
  }

  let { children }: Props = $props();

  let hasToken = $derived(repoServerAdminState.token.length > 0);
  let promptOpen = $derived(!hasToken);
  let tokenInput = $state('');

  function submitToken() {
    if (tokenInput.length > 0) {
      repoServerAdminState.token = tokenInput;
    }
  }
</script>

{#if PUBLIC_REPO_SERVER_ADMIN_ENABLED === 'true'}
  <Dialog.Root open={promptOpen}>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Repository Server Admin Token</Dialog.Title>
        <Dialog.Description>
          Enter the admin token to authenticate with the repository server.
        </Dialog.Description>
      </Dialog.Header>
      <TextInput type="password" label="Admin Token" bind:value={tokenInput} />
      <Button onclick={submitToken} disabled={tokenInput.length === 0}>Authenticate</Button>
    </Dialog.Content>
  </Dialog.Root>

  {#if hasToken}
    {@render children?.()}
  {/if}
{:else}
  <div class="flex flex-col items-center gap-4 p-12">
    <h1 class="text-4xl">Repository Server admin is not available on this instance</h1>
    <Button href={resolve('/home')}>Go Home</Button>
  </div>
{/if}
