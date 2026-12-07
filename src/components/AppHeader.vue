<script setup lang="ts">
/** crumbs: label terakhir = halaman aktif; crumb sebelumnya boleh punya `to` */
import AppIcon from './AppIcon.vue'

defineProps<{ title: string; breadcrumb: { label: string; to?: string }[] }>()
</script>

<template>
  <header class="print:hidden">
    <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-ink-soft">
      <template v-for="(crumb, i) in breadcrumb" :key="crumb.label">
        <AppIcon v-if="i > 0" name="chevron-right" :size="12" />
        <RouterLink v-if="crumb.to && i < breadcrumb.length - 1" :to="crumb.to" class="hover:text-ink">
          {{ crumb.label }}
        </RouterLink>
        <span v-else :class="i === breadcrumb.length - 1 && 'font-normal text-ink'">{{ crumb.label }}</span>
      </template>
    </nav>
    <h1 class="mt-1 text-2xl font-semibold leading-tight">{{ title }}</h1>
  </header>
</template>
