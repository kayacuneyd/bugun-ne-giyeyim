<script setup>
import { computed } from 'vue'
import { resolveOutfit } from '../utils/outfitResolver'

const props = defineProps({
  hour: {
    type: Object,
    default: () => ({})
  },
  gender: {
    type: String,
    default: 'female'
  },
  mode: {
    type: String,
    default: 'city'
  },
  activity: {
    type: String,
    default: 'daily'
  }
})

const outfit = computed(() => resolveOutfit(props.hour, props.mode, props.activity))
const rain = computed(() => (props.hour.precipitationProbability ?? 0) >= 55)
</script>

<template>
  <svg class="full-body-avatar" viewBox="0 0 240 360" role="img" aria-label="Saatlik hava durumuna uygun boydan karakter">
    <ellipse cx="120" cy="340" rx="72" ry="10" fill="#ccd7d1" opacity=".7" />

    <image
      class="open-peeps-base"
      :href="gender === 'male' ? '/bugun-ne-giyeyim/avatars/male.svg' : '/bugun-ne-giyeyim/avatars/female.svg'"
      x="28"
      y="-4"
      width="184"
      height="344"
      preserveAspectRatio="xMidYMid meet"
    />

    <g class="base-body">
      <circle cx="120" cy="58" r="31" fill="#d9ad86" />
      <path v-if="gender === 'female'" d="M91 58 C91 30 105 17 121 17 C143 17 154 36 150 58 C143 47 135 42 120 42 C106 42 98 48 91 58Z" fill="#4a3428" />
      <path v-else d="M91 50 C96 25 132 17 150 43 C143 35 134 32 124 32 C112 32 100 38 91 50Z" fill="#30261f" />
      <circle cx="110" cy="61" r="2" fill="#26352e" />
      <circle cx="130" cy="61" r="2" fill="#26352e" />
      <path d="M112 72 C116 75 124 75 128 72" fill="none" stroke="#8b5f49" stroke-width="2" stroke-linecap="round" />
      <rect x="112" y="86" width="16" height="22" rx="7" fill="#d9ad86" />
    </g>

    <g class="torso" :style="{ '--outfit': outfit.outerColor }">
      <path d="M82 103 C91 95 104 91 120 91 C136 91 149 95 158 103 L170 190 C145 203 95 203 70 190Z" :fill="outfit.outerColor" />
      <path d="M82 103 C72 111 60 144 55 174 C53 184 60 190 69 187 L86 155Z" :fill="outfit.outerColor" />
      <path d="M158 103 C168 111 180 144 185 174 C187 184 180 190 171 187 L154 155Z" :fill="outfit.outerColor" />
      <path d="M120 96 L120 194" stroke="#e8eee9" stroke-width="2" opacity=".48" />
    </g>

    <g v-if="outfit.level === 'cold'" class="cold-layers">
      <path d="M91 96 C98 104 108 108 120 108 C132 108 142 104 149 96" fill="none" stroke="#edf3f0" stroke-width="12" />
      <path d="M84 110 L66 178 M156 110 L174 178" stroke="#26352e" stroke-width="16" stroke-linecap="round" opacity=".22" />
      <path d="M82 27 C89 11 151 11 158 27 L154 54 C136 43 104 43 86 54Z" fill="#26352e" />
      <path d="M91 88 C91 78 149 78 149 88 L145 104 C132 110 108 110 95 104Z" fill="#5b6962" />
    </g>

    <g v-else-if="outfit.level === 'cool'" class="cool-layers">
      <path d="M76 104 C92 116 148 116 164 104 L158 188 C137 198 103 198 82 188Z" fill="#64766d" />
      <path d="M120 112 L120 194" stroke="#edf3f0" stroke-width="2" />
    </g>

    <g v-else-if="outfit.level === 'hot' && mode === 'beach'" class="beach-layers">
      <path d="M82 104 C96 94 144 94 158 104 L151 155 C137 163 103 163 89 155Z" fill="#f1eee4" />
      <path d="M94 106 C102 113 138 113 146 106" fill="none" stroke="#d9b36b" stroke-width="8" />
    </g>

    <g v-if="activity === 'sport'" class="activity-layer">
      <path d="M72 104 C86 92 102 88 120 88 C138 88 154 92 168 104 L158 184 C140 192 100 192 82 184Z" :fill="outfit.level === 'cold' ? '#26352e' : '#5f806f'" />
      <path d="M120 94 L120 186" stroke="#edf3f0" stroke-width="3" opacity=".8" />
      <path d="M88 114 L58 164 M152 114 L182 164" stroke="#26352e" stroke-width="16" stroke-linecap="round" opacity=".15" />
    </g>
    <g v-else-if="activity === 'work'" class="activity-layer">
      <path d="M78 104 C92 94 106 90 120 90 C134 90 148 94 162 104 L154 184 C136 192 104 192 86 184Z" fill="#e7ece8" stroke="#35443d" stroke-width="3" />
      <path d="M120 94 L120 188" stroke="#35443d" stroke-width="2" />
      <path d="M120 112 L132 128 L120 140 L108 128Z" fill="#87978f" />
    </g>
    <g v-else-if="activity === 'night'" class="activity-layer">
      <path d="M78 104 C92 94 106 90 120 90 C134 90 148 94 162 104 L158 190 C138 198 102 198 82 190Z" fill="#26352e" />
    </g>
    <g v-else-if="activity === 'walk'" class="activity-layer">
      <path d="M78 104 C92 94 106 90 120 90 C134 90 148 94 162 104 L156 184 C138 192 102 192 84 184Z" fill="#7f9587" />
    </g>

    <g class="bottoms">
      <template v-if="outfit.level === 'hot' && mode === 'beach'">
        <path d="M91 186 C101 181 139 181 149 186 L142 224 L98 224Z" :fill="outfit.bottomColor" />
      </template>
      <template v-else-if="outfit.level === 'hot'">
        <path d="M82 188 C104 184 136 184 158 188 L150 242 L126 242 L120 196 L114 242 L90 242Z" :fill="outfit.bottomColor" />
      </template>
      <template v-else-if="outfit.level === 'mild'">
        <path d="M82 188 C104 184 136 184 158 188 L154 232 L126 232 L120 196 L114 232 L86 232Z" :fill="outfit.bottomColor" />
      </template>
      <template v-else>
        <path d="M82 188 C104 184 136 184 158 188 L154 300 L126 300 L120 196 L114 300 L86 300Z" :fill="outfit.bottomColor" />
      </template>
    </g>

    <g class="legs">
      <template v-if="outfit.level === 'cold' || outfit.level === 'cool' || outfit.level === 'mild'">
        <rect x="86" y="232" width="28" height="92" rx="12" :fill="outfit.bottomColor" />
        <rect x="126" y="232" width="28" height="92" rx="12" :fill="outfit.bottomColor" />
      </template>
    </g>

    <g class="feet">
      <template v-if="outfit.level === 'hot' && mode === 'beach'">
        <path d="M82 300 C96 294 110 300 112 310 C100 316 76 314 82 300Z" :fill="outfit.footwearColor" />
        <path d="M158 300 C144 294 130 300 128 310 C140 316 164 314 158 300Z" :fill="outfit.footwearColor" />
      </template>
      <template v-else>
        <path d="M82 300 C82 288 112 288 112 300 L114 326 C100 334 72 332 72 318Z" :fill="outfit.footwearColor" />
        <path d="M158 300 C158 288 128 288 128 300 L126 326 C140 334 168 332 168 318Z" :fill="outfit.footwearColor" />
      </template>
    </g>

    <g v-if="rain" class="rain-accessory">
      <path d="M170 205 C164 183 178 165 194 165 C210 165 222 183 216 205Z" fill="#dce7e1" stroke="#68766f" stroke-width="3" />
      <path d="M194 205 L194 244" stroke="#68766f" stroke-width="3" />
    </g>

    <g v-if="outfit.accessories.includes('Güneş gözlüğü')" class="sun-accessory">
      <circle cx="108" cy="62" r="9" fill="none" stroke="#26352e" stroke-width="3" />
      <circle cx="132" cy="62" r="9" fill="none" stroke="#26352e" stroke-width="3" />
      <path d="M117 62 L123 62" stroke="#26352e" stroke-width="3" />
    </g>
  </svg>
</template>

<style scoped>
.full-body-avatar {
  width: 180px;
  height: 270px;
  overflow: visible;
  filter: drop-shadow(0 14px 16px rgba(38, 53, 46, 0.12));
  transition: filter 300ms ease;
}
.open-peeps-base {
  opacity: 1;
}
.base-body,
.torso,
.legs {
  display: none;
}
.torso,
.bottoms,
.legs,
.feet,
.cold-layers,
.cool-layers,
.beach-layers,
.rain-accessory,
.sun-accessory,
.activity-layer {
  animation: layer-in 280ms ease both;
}
@keyframes layer-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
