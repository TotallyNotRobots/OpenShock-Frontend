<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import Container from '$lib/components/Container.svelte';
  import * as Card from '$lib/components/ui/card';
  import * as Tabs from '$lib/components/ui/tabs/index.js';
  import type { Snippet } from 'svelte';

  let { children }: { children?: Snippet } = $props();

  let tab = $derived.by(() => {
    const path = page.url.pathname;
    if (path.includes('/boards')) return 'boards';
    if (path.includes('/chips')) return 'chips';
    return 'versions';
  });

  function navigateTo(sub: 'versions' | 'boards' | 'chips') {
    goto(resolve(`/admin/repo-server/firmware/${sub}`));
  }
</script>

<Container class="flex h-full flex-col">
  <Card.Header class="w-full">
    <Card.Title class="text-3xl">Firmware Management</Card.Title>
    <div class="flex w-full flex-none">
      <Tabs.Root value={tab}>
        <Tabs.List>
          <Tabs.Trigger value="versions" onclick={() => navigateTo('versions')}>
            Versions
          </Tabs.Trigger>
          <Tabs.Trigger value="boards" onclick={() => navigateTo('boards')}>
            Boards
          </Tabs.Trigger>
          <Tabs.Trigger value="chips" onclick={() => navigateTo('chips')}>
            Chips
          </Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
    </div>
  </Card.Header>
  <Card.Content class="flex w-full flex-col space-y-4 overflow-auto">
    {@render children?.()}
  </Card.Content>
</Container>
