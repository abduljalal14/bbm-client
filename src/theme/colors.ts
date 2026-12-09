/**
 * Authentic BBM v2.13.1.14 color tokens extracted from res/values/colors.xml
 * Supports both Bright (default) and Dark themes.
 */
export const BBM_PALETTE = {
  // Core brand blues
  primaryColor: '#0092cc',
  primaryAccent: '#087099',
  primaryBackground: '#067099',
  actionBarBackground: '#007de3',
  standardBlue: '#0092cc',
  lightBlue: '#2da7d0',
  blueLink: '#0073bc',
  customPinColor: '#087099',

  // Setup / Login
  setup2Background: '#1aa3e3',
  setup2BottomBar: '#0e61ae',

  // Chat bubbles
  chatBubbleOutgoing: '#1ca1d6',
  chatBubbleIncoming: '#d6d6d6',
  chatBubbleTextOutgoing: '#ffffff',
  chatBubbleTextIncoming: '#262626',
  chatBubbleAlertIncoming: '#ff0000',
  chatBubbleAlertOutgoing: '#fd6464',
  chatBubbleStatusIncoming: '#909090',
  chatBubbleStatusOutgoing: '#e0f4fc',
  recallText: '#007aaf',

  // Ephemeral / Timed messages
  ephemeralHintIncoming: '#087099',
  ephemeralHintOutgoing: '#76edfb',
  ephemeralHighlight: '#00a8df',

  // Private chat
  privateChatToolbar: '#8b8b8b',

  // Calls & status
  callAcceptGreen: '#779933',
  callHangupRed: '#ff3333',
  statusOnline: '#58c473',
  statusBusy: '#ff3333',
  warningOrange: '#f7941e',

  // Group lobby headers
  groupLobbyEventsHeader: '#779933',
  groupLobbyListsHeader: '#0092cc',
  groupLobbyTileBg: '#ededed',
  groupPictureHeaderDivider: '#3399ff',

  // Group incoming bubble colors (0..9 from colors.xml)
  groupHeaderColors: [
    '#cc3333',
    '#3d49a8',
    '#bf991d',
    '#993388',
    '#5c7829',
    '#d07721',
    '#0e8586',
    '#473380',
    '#726605',
    '#0d4d66',
  ],
  groupBubbleColors: [
    '#f5d6d6',
    '#d8dbee',
    '#f2ebd2',
    '#ebd6e7',
    '#dee4d4',
    '#f6e4d3',
    '#cfe7e7',
    '#dad6e6',
    '#f2ebd2',
    '#cfdbe0',
  ],

  // Contact avatar colors (phone_contact_avatar_color_1..8)
  avatarColors: [
    '#cc3333',
    '#3d49a8',
    '#bf991d',
    '#993388',
    '#5c7829',
    '#d07721',
    '#0e8586',
    '#473380',
  ],
} as const;

export interface BbmTheme {
  mode: 'light' | 'dark';
  primary: string;
  primaryDark: string;
  toolbarBg: string;
  toolbarText: string;
  tabBarBg: string;
  tabActive: string;
  tabInactive: string;
  background: string;
  surface: string;
  conversationBg: string;
  feedsBg: string;
  cardBg: string;
  textPrimary: string;
  textSecondary: string;
  timestamp: string;
  divider: string;
  inputBg: string;
  inputHint: string;
  drawerBg: string;
  drawerHeaderBg: string;
  broadcastText: string;
}

export const LIGHT_THEME: BbmTheme = {
  mode: 'light',
  primary: BBM_PALETTE.primaryColor,
  primaryDark: BBM_PALETTE.primaryAccent,
  toolbarBg: BBM_PALETTE.primaryColor,
  toolbarText: '#ffffff',
  tabBarBg: '#f5f5f5',
  tabActive: BBM_PALETTE.primaryColor,
  tabInactive: '#686868',
  background: '#ffffff',
  surface: '#ffffff',
  conversationBg: '#f5f5f5',
  feedsBg: '#e5e5e5',
  cardBg: '#ffffff',
  textPrimary: '#262626',
  textSecondary: '#555555',
  timestamp: '#686868',
  divider: '#e0e0e0',
  inputBg: '#ffffff',
  inputHint: '#83888e',
  drawerBg: '#ffffff',
  drawerHeaderBg: BBM_PALETTE.primaryAccent,
  broadcastText: '#0073bc',
};

export const DARK_THEME: BbmTheme = {
  mode: 'dark',
  primary: BBM_PALETTE.primaryColor,
  primaryDark: BBM_PALETTE.primaryAccent,
  toolbarBg: '#1c262b',
  toolbarText: '#ffffff',
  tabBarBg: '#252525',
  tabActive: '#00a8df',
  tabInactive: '#9e9e9e',
  background: '#121212',
  surface: '#1e1e1e',
  conversationBg: '#1a1a1a',
  feedsBg: '#121212',
  cardBg: '#262626',
  textPrimary: '#e0e0e0',
  textSecondary: '#9e9e9e',
  timestamp: '#a0a0a0',
  divider: '#2c2c2c',
  inputBg: '#262626',
  inputHint: '#8e8e8e',
  drawerBg: '#1a1a1a',
  drawerHeaderBg: '#0d3b4f',
  broadcastText: '#00a8df',
};
