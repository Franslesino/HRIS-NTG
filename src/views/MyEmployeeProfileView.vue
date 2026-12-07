<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { UserRound } from 'lucide-vue-next'
import { api } from '@/api'
import AppHeader from '@/components/AppHeader.vue'
import InfoCard, { type InfoField } from '@/components/profile/InfoCard.vue'
import ProfileTabs from '@/components/profile/ProfileTabs.vue'
import { PROFILE_TABS, isProfileTab, type ProfileTab } from '@/components/profile/profileTabs'
import { useAuth } from '@/composables/useAuth'
import type { UserAccount } from '@/types/auth'
import {
  GENDER_LABEL,
  MARITAL_LABEL,
  RELATIONSHIP_LABEL,
  label,
} from '@/data/options'
import { displayAssignment } from '@/utils/employee'
import { formatDate, formatLongDate, maskLast4, orDash } from '@/utils/format'
import type { EmployeeDetail } from '@/types/employee'

const route = useRoute()
const router = useRouter()
const { currentUser, refreshUser } = useAuth()

const employee = ref<EmployeeDetail | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const isDummyProfile = ref(false)

const tab = computed<ProfileTab>({
  get: () => (isProfileTab(route.query.tab) ? route.query.tab : 'data'),
  set: (key) => router.replace({ query: { ...route.query, tab: key } }),
})
const tabLabel = computed(() => PROFILE_TABS.find((item) => item.key === tab.value)?.label ?? 'Data Pegawai')
const activeAssignment = computed(() => displayAssignment(employee.value?.assignments ?? []))
const userName = computed(() => currentUser.value?.nama ?? 'Pegawai')
const initials = computed(() =>
  userName.value.split(/\s+/).filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
)

function findField(code: string): string {
  const identifier = employee.value?.identifiers.find((item) => item.typeCode === code)
  return identifier ? maskLast4(identifier.last4) : code === 'NIP' ? orDash(currentUser.value?.nip) : '-'
}

function makeDummyProfile(user: UserAccount): EmployeeDetail {
  const personId = `demo-person-${user.id}`
  const employeeId = `demo-employee-${user.id}`
  const division = user.divisi || 'Operasional'
  const position = user.jabatan || 'Pegawai'
  const office = user.kantor || 'Kantor Pusat'
  const name = user.nama
  const region = (id: string, code: string, regionName: string) => ({ id, code, name: regionName })

  return {
    id: employeeId,
    employeeNumber: 'EMP-DEMO-001',
    person: {
      id: personId,
      frontTitle: '',
      fullName: name,
      backTitle: '',
      birthDate: '1995-08-17',
      gender: 'MALE',
      bloodType: 'O',
      maritalStatus: 'MARRIED',
      phoneNumber: '0812 0000 0000',
      personalEmail: 'pegawai.contoh@example.com',
      religion: region('demo-religion', 'ISLAM', 'Islam'),
      addressLine: 'Jl. Contoh Pegawai No. 12',
      province: region('demo-province', '32', 'Jawa Barat'),
      city: region('demo-city', '3273', 'Kota Bandung'),
      district: region('demo-district', '327309', 'Coblong'),
      village: { ...region('demo-village', '3273091001', 'Dago'), postalCode: '40135' },
    },
    workEmail: user.email || 'pegawai.contoh@example.com',
    workPhone: '022 0000 0000',
    startDate: '2022-08-01',
    endDate: '',
    employmentType: { id: 'demo-type', code: 'PERMANENT', name: 'Karyawan Tetap' },
    employmentStatus: { id: 'demo-status', code: 'ACTIVE', name: 'Aktif', isTerminal: false },
    accountStatus: 'ACTIVE',
    identifiers: [
      { id: 'demo-nik', typeCode: 'NIK', typeName: 'NIK', last4: '0001' },
      { id: 'demo-npwp', typeCode: 'NPWP', typeName: 'NPWP', last4: '0000' },
    ],
    assignments: [
      {
        id: 'demo-assignment-current',
        positionId: 'demo-position',
        positionName: position,
        unitName: division,
        parentUnitName: '',
        officeId: 'demo-office',
        officeName: office,
        reportsToEmployeeId: '',
        reportsToName: 'Manajer Contoh',
        validFrom: '2022-08-01',
        validTo: '',
        isPrimary: true,
        note: '',
      },
    ],
    statusHistories: [],
    workHistories: [
      {
        id: 'demo-work-history',
        employerName: 'PT Contoh Nusantara',
        positionName: 'Staf Operasional',
        startDate: '2020-01-01',
        endDate: '2022-07-31',
        description: 'Data contoh untuk demonstrasi.',
      },
    ],
    educations: [
      {
        id: 'demo-education',
        educationLevelId: 'demo-s1',
        educationLevelName: 'Sarjana (S1)',
        institutionName: 'Universitas Indonesia',
        fieldOfStudy: 'Manajemen',
        graduationYear: 2019,
        isHighest: true,
      },
    ],
    family: [
      {
        id: 'demo-family-spouse',
        relationshipType: 'WIFE',
        gender: 'FEMALE',
        fullName: 'Aulia Rahma',
        birthDate: '1996-04-12',
        phoneNumber: '0812 0000 0001',
        isDependent: false,
      },
      {
        id: 'demo-family-child',
        relationshipType: 'CHILD',
        gender: 'MALE',
        fullName: 'Ryan Adipati',
        birthDate: '2020-06-10',
        phoneNumber: '',
        isDependent: true,
      },
    ],
    banks: [
      {
        id: 'demo-bank',
        bankId: 'demo-bank-ref',
        bankName: 'Mandiri',
        accountNumberLast4: '0000',
        accountHolderName: name,
        isPrimary: true,
        isActive: true,
      },
    ],
  }
}

const identityFields = computed<InfoField[]>(() => {
  const person = employee.value?.person
  const account = currentUser.value
  return [
    { label: 'Nama Lengkap', value: person ? [person.frontTitle, person.fullName, person.backTitle].filter(Boolean).join(' ') : userName.value },
    { label: 'Nomor Pegawai', value: orDash(employee.value?.employeeNumber) },
    { label: 'NIP', value: findField('NIP') },
    { label: 'NIK', value: findField('NIK') },
    { label: 'NPWP', value: findField('NPWP') },
    { label: 'Tanggal Lahir', value: person ? formatLongDate(person.birthDate) : '-' },
    { label: 'Jenis Kelamin', value: person ? label(GENDER_LABEL, person.gender) : '-' },
    { label: 'Golongan Darah', value: person ? (person.bloodType || '-') : '-' },
    { label: 'Agama', value: orDash(person?.religion?.name) },
    { label: 'Status Pernikahan', value: person ? label(MARITAL_LABEL, person.maritalStatus) : '-' },
    { label: 'Peran Akun', value: orDash(account?.roleLabel) },
  ]
})
const contactFields = computed<InfoField[]>(() => [
  { label: 'Email Kantor', value: orDash(employee.value?.workEmail ?? currentUser.value?.email) },
  { label: 'Telepon Kantor', value: orDash(employee.value?.workPhone) },
  { label: 'Nomor HP Pribadi', value: orDash(employee.value?.person.phoneNumber) },
  { label: 'Email Pribadi', value: orDash(employee.value?.person.personalEmail) },
])
const addressFields = computed<InfoField[]>(() => {
  const person = employee.value?.person
  return [
    { label: 'Alamat Jalan', value: orDash(person?.addressLine), wide: true },
    { label: 'Provinsi', value: orDash(person?.province?.name) },
    { label: 'Kota / Kabupaten', value: orDash(person?.city?.name) },
    { label: 'Kecamatan', value: orDash(person?.district?.name) },
    { label: 'Kelurahan / Desa', value: orDash(person?.village?.name) },
    { label: 'Kode Pos', value: orDash(person?.village?.postalCode) },
  ]
})
const assignmentFields = computed<InfoField[]>(() => [
  { label: 'Jabatan', value: orDash(activeAssignment.value?.positionName ?? currentUser.value?.jabatan) },
  { label: 'Departemen / Divisi', value: orDash(activeAssignment.value?.unitName ?? currentUser.value?.divisi) },
  { label: 'Kantor', value: orDash(activeAssignment.value?.officeName ?? currentUser.value?.kantor) },
  { label: 'Atasan Langsung', value: orDash(activeAssignment.value?.reportsToName) },
])
const employmentFields = computed<InfoField[]>(() => [
  { label: 'Jenis Kepegawaian', value: orDash(employee.value?.employmentType.name) },
  { label: 'Status Kepegawaian', value: orDash(employee.value?.employmentStatus.name) },
  { label: 'Tanggal Bergabung', value: employee.value ? formatLongDate(employee.value.startDate) : '-' },
  { label: 'Tanggal Berakhir', value: employee.value ? formatLongDate(employee.value.endDate) : '-' },
  {
    label: 'Status Akun',
    value: employee.value?.accountStatus
      ? employee.value.accountStatus === 'ACTIVE' ? 'Aktif' : employee.value.accountStatus
      : currentUser.value ? 'Aktif' : '-',
  },
])

async function loadProfile() {
  loading.value = true
  error.value = null
  employee.value = null
  isDummyProfile.value = false
  refreshUser()
  try {
    const user = currentUser.value
    if (!user) {
      error.value = 'Sesi pengguna tidak ditemukan. Silakan masuk kembali.'
      return
    }

    const options = await api.listEmployeeOptions()
    const normalizedName = user.nama.trim().toLocaleLowerCase()
    const match =
      options.find((item) => item.id === user.id) ??
      options.find((item) => item.employeeNumber === user.nip) ??
      options.find((item) => item.fullName.trim().toLocaleLowerCase() === normalizedName)
    if (match) employee.value = await api.getEmployee(match.id)
    if (employee.value) {
      const dummyProfile = makeDummyProfile(user)
      if (employee.value.family.length === 0) {
        employee.value.family = dummyProfile.family
        isDummyProfile.value = true
      }
      if (employee.value.banks.length === 0) {
        employee.value.banks = dummyProfile.banks
        isDummyProfile.value = true
      }
    }
    if (!employee.value) {
      employee.value = makeDummyProfile(user)
      isDummyProfile.value = true
    }
  } catch {
    error.value = 'Data profil gagal dimuat. Periksa koneksi Anda lalu coba lagi.'
  } finally {
    loading.value = false
  }
}

onMounted(loadProfile)
</script>

<template>
  <AppHeader title="Profil Saya" :breadcrumb="[{ label: 'Pegawai' }, { label: tabLabel }]" />

  <div v-if="loading" class="mt-8 space-y-5" role="status" aria-label="Memuat profil pegawai">
    <div class="h-[88px] animate-pulse rounded-xl border border-line bg-white" />
    <div class="h-10 animate-pulse rounded-lg bg-white" />
    <div class="h-[360px] animate-pulse rounded-xl border border-line bg-white" />
  </div>

  <div v-else class="mt-8 space-y-5">
    <section class="flex items-center gap-4 rounded-xl border border-line bg-white px-6 py-4">
      <span class="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-purple-100 text-lg font-semibold text-purple-700">
        <UserRound v-if="!employee" :size="26" aria-hidden="true" />
        <span v-else>{{ initials }}</span>
      </span>
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-sm font-semibold">{{ employee?.person.fullName ?? userName }}</h2>
          
        </div>
        <p class="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-ink-soft">
          <span>{{ employee?.employeeNumber ?? currentUser?.nip ?? '-' }}</span>
          <span aria-hidden="true">|</span>
          <span class="font-medium text-ink">{{ activeAssignment?.positionName ?? currentUser?.jabatan ?? '-' }}</span>
          <span aria-hidden="true">|</span>
          <span>{{ activeAssignment?.unitName ?? currentUser?.divisi ?? '-' }}</span>
        </p>
      </div>
    </section>

    <p v-if="error" class="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
      {{ error }}
      <button type="button" class="ml-2 font-semibold underline" @click="loadProfile">Coba lagi</button>
    </p>

    <ProfileTabs v-model="tab" />
    <section :id="`panel-${tab}`" role="tabpanel" :aria-labelledby="`tab-${tab}`" class="space-y-4">
      <template v-if="tab === 'data'">
        <div class="grid gap-4 lg:grid-cols-2">
          <div class="space-y-4">
            <InfoCard title="Identitas Diri" :fields="identityFields" />
            <InfoCard title="Kontak" :fields="contactFields" />
          </div>
          <div class="space-y-4">
            <InfoCard title="Alamat" :fields="addressFields" />
            <InfoCard title="Jabatan & Unit Kerja" :fields="assignmentFields" />
          </div>
        </div>
        <InfoCard title="Status Kepegawaian" :fields="employmentFields" />
      </template>

      <section v-else-if="tab === 'jabatan'" class="space-y-4">
        <div class="rounded-xl border border-line bg-white p-6">
          <h2 class="text-sm font-semibold">Riwayat Jabatan & Penempatan</h2>
          <div v-if="employee?.assignments.length" class="mt-4 overflow-x-auto">
            <table class="w-full min-w-[640px] text-left text-sm">
              <thead class="text-xs text-ink-soft"><tr><th class="py-2 pr-4 font-normal">Jabatan</th><th class="py-2 pr-4 font-normal">Unit Kerja</th><th class="py-2 pr-4 font-normal">Kantor</th><th class="py-2 pr-4 font-normal">Mulai</th><th class="py-2 font-normal">Selesai</th></tr></thead>
              <tbody>
                <tr v-for="item in employee.assignments" :key="item.id" class="border-t border-line">
                  <td class="py-3 pr-4 font-medium">{{ item.positionName }}</td><td class="py-3 pr-4">{{ item.unitName }}</td><td class="py-3 pr-4">{{ orDash(item.officeName) }}</td><td class="py-3 pr-4">{{ formatDate(item.validFrom) }}</td><td class="py-3">{{ item.validTo ? formatDate(item.validTo) : 'Sekarang' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="mt-3 text-sm text-ink-soft">Riwayat jabatan belum tersedia.</p>
        </div>
        <div class="rounded-xl border border-line bg-white p-6">
          <h2 class="text-sm font-semibold">Riwayat Pekerjaan Sebelumnya</h2>
          <div v-if="employee?.workHistories.length" class="mt-4 overflow-x-auto">
            <table class="w-full min-w-[600px] text-left text-sm">
              <thead class="text-xs text-ink-soft"><tr><th class="py-2 pr-4 font-normal">Perusahaan</th><th class="py-2 pr-4 font-normal">Jabatan</th><th class="py-2 pr-4 font-normal">Mulai</th><th class="py-2 pr-4 font-normal">Selesai</th><th class="py-2 font-normal">Keterangan</th></tr></thead>
              <tbody>
                <tr v-for="item in employee.workHistories" :key="item.id" class="border-t border-line">
                  <td class="py-3 pr-4 font-medium">{{ item.employerName }}</td><td class="py-3 pr-4">{{ item.positionName }}</td><td class="py-3 pr-4">{{ formatDate(item.startDate) }}</td><td class="py-3 pr-4">{{ formatDate(item.endDate) }}</td><td class="py-3">{{ orDash(item.description) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="mt-3 text-sm text-ink-soft">Riwayat pekerjaan sebelumnya belum tersedia.</p>
        </div>
      </section>

      <section v-else-if="tab === 'pendidikan'" class="rounded-xl border border-line bg-white p-6">
        <h2 class="text-sm font-semibold">Riwayat Pendidikan Formal</h2>
        <div v-if="employee?.educations.length" class="mt-4 overflow-x-auto">
          <table class="w-full min-w-[600px] text-left text-sm">
            <thead class="text-xs text-ink-soft"><tr><th class="py-2 pr-4 font-normal">Jenjang</th><th class="py-2 pr-4 font-normal">Institusi</th><th class="py-2 pr-4 font-normal">Jurusan</th><th class="py-2 pr-4 font-normal">Tahun Lulus</th><th class="py-2 font-normal">Tertinggi</th></tr></thead>
            <tbody>
              <tr v-for="item in employee.educations" :key="item.id" class="border-t border-line">
                <td class="py-3 pr-4 font-medium">{{ item.educationLevelName }}</td><td class="py-3 pr-4">{{ item.institutionName }}</td><td class="py-3 pr-4">{{ item.fieldOfStudy }}</td><td class="py-3 pr-4">{{ item.graduationYear ?? '-' }}</td><td class="py-3">{{ item.isHighest ? 'Ya' : 'Tidak' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="mt-3 text-sm text-ink-soft">Riwayat pendidikan belum tersedia.</p>
      </section>

      <section v-else-if="tab === 'keluarga'" class="rounded-xl border border-line bg-white p-6">
        <h2 class="text-sm font-semibold">Data Anggota Keluarga</h2>
        <div v-if="employee?.family.length" class="mt-4 overflow-x-auto">
          <table class="w-full min-w-[620px] text-left text-sm">
            <thead class="text-xs text-ink-soft"><tr><th class="py-2 pr-4 font-normal">Hubungan</th><th class="py-2 pr-4 font-normal">Nama</th><th class="py-2 pr-4 font-normal">Jenis Kelamin</th><th class="py-2 pr-4 font-normal">Tanggal Lahir</th><th class="py-2 font-normal">Tanggungan</th></tr></thead>
            <tbody>
              <tr v-for="item in employee.family" :key="item.id" class="border-t border-line">
                <td class="py-3 pr-4">{{ label(RELATIONSHIP_LABEL, item.relationshipType) }}</td><td class="py-3 pr-4 font-medium">{{ item.fullName }}</td><td class="py-3 pr-4">{{ label(GENDER_LABEL, item.gender) }}</td><td class="py-3 pr-4">{{ formatDate(item.birthDate) }}</td><td class="py-3">{{ item.isDependent ? 'Ya' : 'Tidak' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="mt-3 text-sm text-ink-soft">Data anggota keluarga belum tersedia.</p>
      </section>

      <section v-else class="rounded-xl border border-line bg-white p-6">
        <h2 class="text-sm font-semibold">Rekening Bank</h2>
        <div v-if="employee?.banks.length" class="mt-4 overflow-x-auto">
          <table class="w-full min-w-[520px] text-left text-sm">
            <thead class="text-xs text-ink-soft"><tr><th class="py-2 pr-4 font-normal">Nama Bank</th><th class="py-2 pr-4 font-normal">No. Rekening</th><th class="py-2 pr-4 font-normal">Nama Pemilik</th><th class="py-2 font-normal">Status</th></tr></thead>
            <tbody>
              <tr v-for="item in employee.banks" :key="item.id" class="border-t border-line">
                <td class="py-3 pr-4 font-medium">{{ item.bankName }}</td><td class="py-3 pr-4">{{ maskLast4(item.accountNumberLast4) }}</td><td class="py-3 pr-4">{{ item.accountHolderName }}</td><td class="py-3">{{ item.isPrimary ? 'Rekening Utama' : 'Cadangan' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="mt-3 text-sm text-ink-soft">Data rekening bank belum tersedia.</p>
      </section>
    </section>
  </div>
</template>
