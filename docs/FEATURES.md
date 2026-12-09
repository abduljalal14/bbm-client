# BBM Client — Status Fitur & Gap Analysis

Dokumen ini membandingkan fitur yang **sudah diimplementasikan** pada klien React Native (`bbm-client`) terhadap hasil reverse engineering APK **BBM v2.13.1.14 (`com.bbm`, 138 Activity)**, serta daftar fitur yang **belum ada** (baik di sisi klien maupun integrasi backend).

---

## 1. Fitur yang Sudah Ada (`bbm-client`)

### A. Autentikasi & Profil
| Fitur | Referensi APK BBM | Implementasi di Repo | Status |
| --- | --- | --- | --- |
| Layar Login BBID (mode demo/lokal) | `LoginWrapperActivity`, `LoginActivity` | `src/screens/LoginScreen.tsx` | ✅ Ada (mock) |
| Profil Sendiri, Edit Nama, Personal Message, Status Musik (*Listening To*) | `ViewProfileActivity`, `EditProfileNameActivity`, `UpdateStatusActivity` | `src/screens/ProfileScreen.tsx` | ✅ Ada |
| Status Ketersediaan (*Available / Busy / Away*) | Status indicator BBM | `src/components/Avatar.tsx`, `ProfileScreen.tsx` | ✅ Ada |
| Pilih 15 Avatar Default BBM Asli | `ProfileDefaultIconActivity` | `src/screens/ProfileScreen.tsx`, `src/assets/bbmAssets.ts` | ✅ Ada |
| BBM PIN 8-karakter | `CustomPinSubscriptionActivity` | `src/screens/InvitesScreen.tsx`, `DrawerMenu.tsx` | ✅ Ada (statis/lokal) |

### B. Navigasi & Tema Klasik BBM v2.13 ("Bali")
| Fitur | Referensi APK BBM | Implementasi di Repo | Status |
| --- | --- | --- | --- |
| Main Toolbar + Top Tab Bar (*Chats, Contacts, Groups, Feeds*) | `activity_main.xml`, `fragment_main_activity.xml` (`BbmTablayout`) | `App.tsx` | ✅ Ada |
| Slide-out Navigation Drawer | `DrawerLayout` di `activity_main.xml` | `src/components/DrawerMenu.tsx` | ✅ Ada |
| Palet Warna Asli BBM v2.13 (Light & Dark Theme) | `res/values/colors.xml` (`brightstyle_*`, `darkstyle_*`) | `src/theme/colors.ts` | ✅ Ada |
| Pencarian Lokal (Chats & Contacts) | `InAppSearchActivity` | `App.tsx`, `ChatsScreen.tsx`, `ContactsScreen.tsx` | ✅ Ada (dasar) |

### C. Messaging & Chat
| Fitur | Referensi APK BBM | Implementasi di Repo | Status |
| --- | --- | --- | --- |
| Daftar Chat + Unread Badge | `fragment_chats.xml` | `src/screens/ChatsScreen.tsx` | ✅ Ada |
| Chat 1-on-1, Private Chat (toolbar `#8b8b8b`), dan Group Chat (warna pengirim `0..9`) | `ConversationActivity`, `PrivateConversationActivity`, `GroupConversationActivity` | `src/screens/ConversationScreen.tsx` | ✅ Ada |
| **PING!!!** (teks merah tebal + getar + suara asli `high_priority.wav`) | `ic_item_message_ping`, `high_priority.wav` | `ConversationScreen.tsx`, `BbmContext.tsx`, `soundService.ts` | ✅ Ada |
| Status Pesan **✓ / D / R** dengan ikon asli BBM | `ic_item_message_sent`, `delivered`, `r` | `ChatsScreen.tsx`, `ConversationScreen.tsx` | ✅ Ada (simulasi timer) |
| **Timed / Ephemeral Message** (5s / 10s / 30s auto-expire) | `EphemeralViewActivity`, `hasTimebomb` | `ConversationScreen.tsx`, `BbmContext.tsx` | ✅ Ada (teks) |
| **Retract / Recall Message** (long-press pesan terkirim) | `recallText` | `ConversationScreen.tsx`, `BbmContext.tsx` | ✅ Ada |
| **200 Emoticon Klasik BBM** (picker + inline PNG di bubble chat) | `assets/emoticon/*`, `res/raw/emoticons.json` | `src/assets/emoticons.ts`, `src/components/RichMessageText.tsx` | ✅ Ada |
| **Broadcast Message** ke banyak kontak | `BroadcastActivity` | `src/screens/BroadcastScreen.tsx` | ✅ Ada |
| Suara Notifikasi & Voice Note Start (`expo-audio`) | `res/raw/*.wav` | `src/services/soundService.ts` | ✅ Ada |

### D. Contacts, Invites, Groups, Feeds & Channels
| Fitur | Referensi APK BBM | Implementasi di Repo | Status |
| --- | --- | --- | --- |
| Daftar Kontak + Mulai Normal/Private Chat | `fragment_contacts.xml` | `src/screens/ContactsScreen.tsx` | ✅ Ada |
| Invite via 8-digit PIN, Accept / Decline / Cancel Pending Invite | `InviteActivity`, `InvitesActivity`, `ReceivedPendingInviteActivity`, `SentPendingInviteActivity` | `src/screens/InvitesScreen.tsx` | ✅ Ada |
| BBM Groups & Group Lobby (Group Chat, Shared Lists, Shared Events) | `fragment_groups.xml`, `GroupLobbyActivity`, `GroupListsActivity`, `GroupEventsActivity` | `src/screens/GroupsScreen.tsx` | ✅ Ada (dasar) |
| Feeds / Updates ("What's on your mind?" + Like) | `fragment_updates.xml`, `ShareToFeedActivity` | `src/screens/FeedsScreen.tsx` | ✅ Ada (dasar) |
| BBM Channels (Join/Leave, daftar post, Like) | `ChannelsMainActivity`, `ViewSubscribedChannelActivity` | `src/screens/ChannelsScreen.tsx` | ✅ Ada (dasar) |
| Settings (Dark Theme, Chat Font Size, PING Vibration, Read Receipts, Reset Demo) | `SettingsActivity`, `ChatFontSettingsActivity` | `src/screens/SettingsScreen.tsx` | ✅ Ada |
| Arsitektur Repository Siap Backend (`IBbmRepository` + `AsyncStorage`) | — | `src/services/repository.ts`, `mockRepository.ts` | ✅ Ada |

---

## 2. Fitur yang Belum Ada (Gap Analysis)

### A. Fitur Client / UI / Perangkat (Belum Diimplementasikan)
1. **Media & Attachment Nyata di Chat**
   - Kirim & tampilkan foto dari kamera / galeri (`ImagePickerActivity`, `ConversationPictureViewerActivity`, `CropImage`).
   - Rekam & putar **Voice Note** nyata dengan waveform/durasi (`AudioPlayerActivity`) — saat ini tombol mikrofon baru mengirim placeholder teks + efek suara start.
   - Kirim lampiran file/dokumen (`FilePickerActivity`).
   - Timed / Ephemeral **Picture** (tahan layar untuk melihat gambar sementara + deteksi screenshot di `EphemeralViewActivity`).
2. **BBM Voice & Video Call**
   - Layar panggilan masuk (`IncomingCallActivity`), layar sedang menelepon (`InCallActivity`), mute/speaker/hangup, serta integrasi WebRTC.
3. **QR / BBM Barcode Scanner & Generator Nyata**
   - Generate QR code dari BBM PIN dan scan QR kamera (`CaptureBarcodeActivity`, `CaptureActivity`).
   - Invite via SMS / Email / NFC Tap-to-Invite (`TapToInviteActivity`).
4. **Multi-Person Chat (MPC) & Fitur Grup Lanjutan**
   - Buat grup baru (`NewGroupActivity`), kelola admin/password grup (`GroupAdmin*Activity`), tambah/keluarkan anggota, galeri **Group Pictures** & komentar (`GroupPictureActivity`, `GroupPictureCommentsActivity`), komentar di Group Lists (`GroupListsCommentActivity`).
   - Pengaturan riwayat chat grup (`GroupChatHistorySettingsActivity`).
5. **Stickers & BBM Shop**
   - Sticker Picker di panel input chat, manajemen paket stiker (`StickerSettingsActivity`), dan BBM Store (`StoreHomeActivity`, `StickerDetailsActivity`).
6. **Location Sharing / Glympse**
   - Berbagi lokasi statis & live location (`GlympseViewerActivity`).
7. **Channels Lanjutan**
   - Buat channel sendiri (`NewChannelActivity`), posting ke channel (`AddChannelPostActivity`), komentar/balasan post (`ViewChannelPostActivity`), statistik channel (`ChannelStatsActivity`), dan kategori/pencarian channel (`SearchResultsChannelsActivity`).
8. **Privasi, Kontak & Sistem**
   - Daftar kontak diblokir (`BlockedContactsActivity`) & kategori kontak kustom (`SelectCategoryActivity`).
   - Komentar & detail notifikasi like di Feeds (`FeedsLikesNotificationActivity`).
   - Share dari aplikasi luar ke BBM (`SingleEntryShareActivity`) dan deep linking (`OpenInBbmActivity`).
   - Notifikasi lokal/push & custom ringtone (`NotificationSettingsActivity`).

### B. Fitur Backend & Realtime (Belum Dihubungkan)
Saat ini seluruh data masih menggunakan `MockBbmRepository` (`AsyncStorage` lokal). Untuk aplikasi produksi dengan **Laravel**, **NestJS**, atau **Supabase**, komponen berikut belum dibuat:
1. **Autentikasi Nyata**: Register/Login (JWT / Sanctum / Supabase Auth), reset password, generasi & keunikan **BBM PIN** di server.
2. **Realtime Messaging**: Pengiriman pesan instan dua arah (Laravel Reverb / NestJS Socket.IO / Supabase Realtime).
3. **Status D/R & Presence Nyata**: Sinkronisasi status *Online / Last Seen*, *Typing indicator*, dan tanda **D (Delivered)** / **R (Read)** dari perangkat lawan bicara.
4. **Push Notifications**: FCM (Android) & APNs (iOS) agar pesan dan **PING!!!** masuk saat aplikasi di background.
5. **Object Storage**: Upload avatar kustom, gambar chat, voice note, dan file (S3 / Cloudflare R2 / Supabase Storage).
6. **Enkripsi Private / Protected Chat**: Pertukaran kunci (*key exchange*) dan penghapusan pesan *timed* di sisi server.

---

## 3. Rekomendasi Urutan Pengembangan Berikutnya

1. **Tahap 1 — Integrasi Backend Inti** (implementasi `IBbmRepository` untuk pilihan backend: Laravel / NestJS / Supabase):
   - Auth + BBM PIN unik, Contacts & PIN Invites, Realtime Chat + status `D`/`R` nyata + `PING!!!`.
2. **Tahap 2 — Media & Perangkat**:
   - `expo-image-picker` (kirim foto + avatar kustom), `expo-audio` recorder (voice note nyata), `expo-camera` (scan QR BBM PIN).
3. **Tahap 3 — Fitur Sosial & Realtime Lanjutan**:
   - Push Notifications (`expo-notifications`), Group creation & Group Pictures, Feeds comments, BBM Voice Call (WebRTC).
