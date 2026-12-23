<script setup lang="ts">
import { useId } from 'vue'

const clip = useId()
</script>

<template>
  <svg viewBox="0 0 96 96" class="shrink-0" aria-hidden="true">
    <defs>
      <clipPath :id="clip"><circle cx="48" cy="48" r="48" /></clipPath>
    </defs>
    <g :clip-path="`url(#${clip})`">
      <rect width="96" height="96" fill="#ffd3b8" />
      <circle cx="74" cy="20" r="30" fill="#ffbf99" />
      <path
        d="M22 47C20 21 34 9 49 9s29 12 27 38c-.6 9 3 14 5 21 2 8-4 13-12 13H28c-8 0-13-5-11-13 2-7 5.600-12 5-21z"
        fill="#38211c"
      />
      <path d="M40 58h17v15c0 5-17 5-17 0z" fill="#c98660" />
      <path d="M10 99c1-17 12-23 29-26 3 6 15 6 18 0 17 3 28 9 29 26z" fill="#c7470a" />
      <path d="M39 73c-3 .6-5 1-7 2l9 11 7-7c-4 0-8-3-9-6zM57 73c3 .6 5 1 7 2l-9 11-7-7c4 0 8-3 9-6z" fill="#fff" />
      <circle cx="28.500" cy="46" r="4.500" fill="#dc9c75" />
      <circle cx="68.500" cy="46" r="4.500" fill="#dc9c75" />
      <path d="M29 40c0-15 8-22 19.500-22S68 25 68 40c0 16-8.500 26-19.500 26S29 56 29 40z" fill="#eab08b" />
      <circle cx="36" cy="50.500" r="4" fill="#ef8f73" opacity=".55" />
      <circle cx="61" cy="50.500" r="4" fill="#ef8f73" opacity=".55" />
      <path
        d="M36.500 36.500c2-1.800 4.500-1.800 6.500-.6M54 35.900c2-1.200 4.500-1.200 6.500.6"
        fill="none"
        stroke="#38211c"
        stroke-width="1.900"
        stroke-linecap="round"
      />
      <g class="eyes" fill="#2a1815">
        <ellipse cx="40" cy="43" rx="2.700" ry="3.300" />
        <ellipse cx="57" cy="43" rx="2.700" ry="3.300" />
        <circle cx="41" cy="41.800" r=".9" fill="#fff" />
        <circle cx="58" cy="41.800" r=".9" fill="#fff" />
      </g>
      <path
        d="M48.500 45.500c-.8 2-1 3.200.6 3.600"
        fill="none"
        stroke="#c98660"
        stroke-width="1.500"
        stroke-linecap="round"
      />
      <path d="M41 53.500c3 1 12 1 15 0-.8 5-4 7.500-7.500 7.500S41.800 58.500 41 53.500z" fill="#8f2f2a" />
      <path
        d="M42 54c3 .8 10 .8 13 0-.3 1.500-.7 2.300-1.300 2.900-3 .5-7.400.5-10.400 0C42.700 56.300 42.300 55.500 42 54z"
        fill="#fff"
      />
      <path d="M27 42c0-18 9-27 23-27 12 0 20 8 20 25-5-3-9-8-11-14-6 8-18 11-26 9-3 1-5 3-6 7z" fill="#4a2c24" />
      <path
        d="M26 44C25 22 34 11 48.500 11S72 22 71 44"
        fill="none"
        stroke="#0b2340"
        stroke-width="3.600"
        stroke-linecap="round"
      />
      <rect x="22" y="39" width="8" height="14" rx="4" fill="#0b2340" />
      <rect x="67" y="39" width="8" height="14" rx="4" fill="#0b2340" />
      <path d="M26 52c0 8 5 12 13 12.500" fill="none" stroke="#0b2340" stroke-width="2.400" stroke-linecap="round" />
      <rect x="37" y="62" width="8" height="5" rx="2.500" fill="#0b2340" />
    </g>
  </svg>
</template>

<style scoped>
.eyes {
  transform-origin: 48px 43px;
  animation: blink 4.6s infinite;
}
@keyframes blink {
  0%,
  94%,
  100% {
    transform: scaleY(1);
  }
  97% {
    transform: scaleY(0.08);
  }
}
</style>
