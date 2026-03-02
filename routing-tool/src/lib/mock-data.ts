// ────────────────────────────────────────────────────────────
// mock-data.ts  –  Seed data for the routing-tool prototype
// ────────────────────────────────────────────────────────────

import type {
  User,
  Brand,
  Project,
  Folder,
  Proof,
  Comment,
  ActivityEvent,
  Notification,
  GuestSession,
  UploadLink,
  ReviewPipeline,
  ReviewerGroup,
} from './types';

// ── Helpers ────────────────────────────────────────────────

/** Return an ISO string for `daysAgo` days before now, at the given hour. */
function daysAgo(days: number, hour = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

// ── Users ──────────────────────────────────────────────────

export function getInitialUsers(): User[] {
  return [
    {
      id: 'u1',
      name: 'Keilly Fernandez',
      email: 'keilly.fernandez@routingtool.io',
      initials: 'KF',
      role: 'pm',
    },
    {
      id: 'u2',
      name: 'Marcus Rivera',
      email: 'marcus.rivera@routingtool.io',
      initials: 'MR',
      role: 'content-art',
    },
    {
      id: 'u3',
      name: 'Dr. Anita Patel',
      email: 'anita.patel@routingtool.io',
      initials: 'AP',
      role: 'review-only',
    },
    {
      id: 'u4',
      name: 'Emily DeCandia',
      email: 'emily.decandia@routingtool.io',
      initials: 'ED',
      role: 'pm',
    },
  ];
}

// ── Brands ─────────────────────────────────────────────────

export function getInitialBrands(): Brand[] {
  return [
    {
      id: 'b1',
      name: 'Alderon Biolabs',
      slug: 'alderon',
      description: 'Complement-mediated diseases pipeline',
      logoInitials: 'AL',
      color: '#5a9d8c',
      projectCount: 3,
      memberCount: 4,
      createdAt: daysAgo(90),
    },
    {
      id: 'b2',
      name: 'Meridian Therapeutics',
      slug: 'meridian',
      description: 'Gene therapy platform',
      logoInitials: 'MT',
      color: '#4f7b9d',
      projectCount: 1,
      memberCount: 3,
      createdAt: daysAgo(60),
    },
    {
      id: 'b3',
      name: 'Northfield Pharma',
      slug: 'northfield-pharma',
      description: 'Specialty generics portfolio',
      logoInitials: 'NP',
      color: '#e8b519',
      projectCount: 1,
      memberCount: 2,
      createdAt: daysAgo(45),
    },
  ];
}

// ── Projects ───────────────────────────────────────────────

export function getInitialProjects(): Project[] {
  return [
    {
      id: 'p1',
      brandId: 'b1',
      name: 'Q2 Campaign Launch',
      description: 'Multi-channel campaign for Q2 product awareness',
      status: 'active',
      pmId: 'u1',
      memberIds: ['u1', 'u2', 'u3'],
      proofCount: 4,
      createdAt: daysAgo(14),
      updatedAt: daysAgo(1),
    },
    {
      id: 'p2',
      brandId: 'b1',
      name: 'Product Claims Update',
      description: 'Update product claims per latest clinical data',
      status: 'active',
      pmId: 'u1',
      memberIds: ['u1', 'u3'],
      proofCount: 2,
      createdAt: daysAgo(12),
      updatedAt: daysAgo(2),
    },
    {
      id: 'p3',
      brandId: 'b1',
      name: 'Regulatory Filing',
      description: 'FDA submission package preparation',
      status: 'draft',
      pmId: 'u4',
      memberIds: ['u4', 'u3'],
      proofCount: 0,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
    },
    {
      id: 'p4',
      brandId: 'b2',
      name: 'Brand Refresh 2026',
      description: 'Visual identity and guidelines refresh',
      status: 'active',
      pmId: 'u4',
      memberIds: ['u4', 'u2'],
      proofCount: 1,
      createdAt: daysAgo(10),
      updatedAt: daysAgo(3),
    },
    {
      id: 'p5',
      brandId: 'b3',
      name: 'Annual Report',
      description: '2025 annual report for stakeholders',
      status: 'active',
      pmId: 'u1',
      memberIds: ['u1', 'u2'],
      proofCount: 1,
      createdAt: daysAgo(8),
      updatedAt: daysAgo(4),
    },
  ];
}

// ── Folders ────────────────────────────────────────────────

export function getInitialFolders(): Folder[] {
  return [
    // Q2 Campaign Launch (p1) — deep nested structure
    { id: 'f1', projectId: 'p1', parentId: null, name: '_Archived Clients', order: 0 },
    { id: 'f2', projectId: 'p1', parentId: null, name: '_Internal', order: 1 },
    { id: 'f3', projectId: 'p1', parentId: 'f2', name: 'AI Products', order: 0 },
    { id: 'f4', projectId: 'p1', parentId: 'f2', name: 'Flince Internal', order: 1 },
    { id: 'f5', projectId: 'p1', parentId: 'f4', name: 'VA-MKG-9216_IBO Flince Privacy Policy', order: 0 },
    { id: 'f6', projectId: 'p1', parentId: 'f5', name: 'SYN-REMI-23995 NSDDS Drivers', order: 0 },
    { id: 'f17', projectId: 'p1', parentId: 'f6', name: 'Final Deliverables', order: 0 },
    { id: 'f7', projectId: 'p1', parentId: 'f4', name: 'VA-MKG-9216_IBO Flince Website Terms of Use', order: 1 },
    { id: 'f8', projectId: 'p1', parentId: 'f2', name: 'Magnolia Innovation Internal', order: 2 },
    { id: 'f9', projectId: 'p1', parentId: null, name: 'Creative Assets', order: 2 },
    { id: 'f10', projectId: 'p1', parentId: 'f9', name: 'Print', order: 0 },
    { id: 'f11', projectId: 'p1', parentId: 'f9', name: 'Digital', order: 1 },
    { id: 'f12', projectId: 'p1', parentId: null, name: 'Medical Review', order: 3 },
    { id: 'f13', projectId: 'p1', parentId: null, name: 'Final Approvals', order: 4 },

    // Product Claims Update (p2)
    { id: 'f14', projectId: 'p2', parentId: null, name: 'Source Documents', order: 0 },
    { id: 'f15', projectId: 'p2', parentId: null, name: 'Review Drafts', order: 1 },
    { id: 'f16', projectId: 'p2', parentId: null, name: 'Approved', order: 2 },
  ];
}

// ── Proofs ──────────────────────────────────────────────────

export function getInitialProofs(): Proof[] {
  return [
    // 1. Q2 Campaign Brief v2
    {
      id: 'proof1',
      projectId: 'p1',
      folderId: 'f9', // Creative Assets
      name: 'Q2 Campaign Brief v2',
      currentVersionId: 'pv1-2',
      versions: [
        {
          id: 'pv1-1',
          proofId: 'proof1',
          versionNumber: 1,
          fileType: 'pdf',
          fileName: 'Q2_Campaign_Brief_v1.pdf',
          fileSize: '2.4 MB',
          uploadedBy: 'u1',
          uploadedAt: daysAgo(13, 9),
        },
        {
          id: 'pv1-2',
          proofId: 'proof1',
          versionNumber: 2,
          fileType: 'pdf',
          fileName: 'Q2_Campaign_Brief_v2.pdf',
          fileSize: '2.7 MB',
          uploadedBy: 'u1',
          uploadedAt: daysAgo(8, 14),
        },
      ],
      assignees: [
        { userId: 'u2', role: 'reviewer', decision: 'approved', decidedAt: daysAgo(6, 11) },
        { userId: 'u3', role: 'approver', decision: 'changes-requested', decidedAt: daysAgo(5, 16), dueDate: daysAgo(-3) },
      ],
      status: 'changes-requested',
      createdBy: 'u1',
      createdAt: daysAgo(13, 9),
      updatedAt: daysAgo(5, 16),
      guestToken: 'guest-proof1-v2',
      pipelineId: 'pipe1',
    },

    // 2. Speaker Deck - Efficacy Data
    {
      id: 'proof2',
      projectId: 'p1',
      folderId: 'f12', // Medical Review
      name: 'Speaker Deck - Efficacy Data',
      currentVersionId: 'pv2-1',
      versions: [
        {
          id: 'pv2-1',
          proofId: 'proof2',
          versionNumber: 1,
          fileType: 'pdf',
          fileName: 'Speaker_Deck_Efficacy.pdf',
          fileSize: '8.1 MB',
          uploadedBy: 'u2',
          uploadedAt: daysAgo(10, 11),
          convertedFrom: 'pptx',
        },
      ],
      assignees: [
        { userId: 'u3', role: 'approver', decision: 'pending', dueDate: daysAgo(-5) },
        { userId: 'u1', role: 'reviewer', decision: 'approved', decidedAt: daysAgo(7, 15) },
      ],
      status: 'in-review',
      createdBy: 'u2',
      createdAt: daysAgo(10, 11),
      updatedAt: daysAgo(7, 15),
      guestToken: 'guest-proof2',
      pipelineId: 'pipe2',
    },

    // 3. Product Video - 60s Spot
    {
      id: 'proof3',
      projectId: 'p1',
      folderId: 'f11', // Digital
      name: 'Product Video - 60s Spot',
      currentVersionId: 'pv3-2',
      versions: [
        {
          id: 'pv3-1',
          proofId: 'proof3',
          versionNumber: 1,
          fileType: 'video',
          fileName: 'Product_Video_60s_v1.mp4',
          fileSize: '48.2 MB',
          uploadedBy: 'u2',
          uploadedAt: daysAgo(11, 10),
        },
        {
          id: 'pv3-2',
          proofId: 'proof3',
          versionNumber: 2,
          fileType: 'video',
          fileName: 'Product_Video_60s_v2.mp4',
          fileSize: '52.1 MB',
          uploadedBy: 'u2',
          uploadedAt: daysAgo(6, 9),
        },
      ],
      assignees: [
        { userId: 'u1', role: 'approver', decision: 'approved', decidedAt: daysAgo(4, 14) },
        { userId: 'u3', role: 'reviewer', decision: 'approved', decidedAt: daysAgo(4, 17) },
      ],
      status: 'approved',
      createdBy: 'u2',
      createdAt: daysAgo(11, 10),
      updatedAt: daysAgo(4, 14),
    },

    // 4. Claims Reference Sheet
    {
      id: 'proof4',
      projectId: 'p2',
      folderId: 'f14', // Source Documents
      name: 'Claims Reference Sheet',
      currentVersionId: 'pv4-1',
      versions: [
        {
          id: 'pv4-1',
          proofId: 'proof4',
          versionNumber: 1,
          fileType: 'pdf',
          fileName: 'Claims_Reference_Sheet.pdf',
          fileSize: '1.1 MB',
          uploadedBy: 'u1',
          uploadedAt: daysAgo(12, 8),
        },
      ],
      assignees: [
        { userId: 'u3', role: 'approver', decision: 'approved', decidedAt: daysAgo(9, 13) },
      ],
      status: 'approved',
      createdBy: 'u1',
      createdAt: daysAgo(12, 8),
      updatedAt: daysAgo(9, 13),
    },

    // 5. Updated Label Copy
    {
      id: 'proof5',
      projectId: 'p2',
      folderId: 'f15', // Review Drafts
      name: 'Updated Label Copy',
      currentVersionId: 'pv5-1',
      versions: [
        {
          id: 'pv5-1',
          proofId: 'proof5',
          versionNumber: 1,
          fileType: 'pdf',
          fileName: 'Updated_Label_Copy.pdf',
          fileSize: '0.8 MB',
          uploadedBy: 'u1',
          uploadedAt: daysAgo(7, 10),
        },
      ],
      assignees: [
        { userId: 'u3', role: 'approver', decision: 'pending', dueDate: daysAgo(-2) },
      ],
      status: 'in-review',
      createdBy: 'u1',
      createdAt: daysAgo(7, 10),
      updatedAt: daysAgo(7, 10),
    },

    // 6. Meridian Brand Guide v3
    {
      id: 'proof6',
      projectId: 'p4',
      folderId: null,
      name: 'Meridian Brand Guide v3',
      currentVersionId: 'pv6-1',
      versions: [
        {
          id: 'pv6-1',
          proofId: 'proof6',
          versionNumber: 1,
          fileType: 'pdf',
          fileName: 'Meridian_Brand_Guide_v3.pdf',
          fileSize: '14.3 MB',
          uploadedBy: 'u2',
          uploadedAt: daysAgo(9, 13),
        },
      ],
      assignees: [
        { userId: 'u4', role: 'approver', decision: 'approved', decidedAt: daysAgo(6, 10) },
      ],
      status: 'approved',
      createdBy: 'u2',
      createdAt: daysAgo(9, 13),
      updatedAt: daysAgo(6, 10),
    },

    // 7. Annual Financials Summary
    {
      id: 'proof7',
      projectId: 'p5',
      folderId: null,
      name: 'Annual Financials Summary',
      currentVersionId: 'pv7-1',
      versions: [
        {
          id: 'pv7-1',
          proofId: 'proof7',
          versionNumber: 1,
          fileType: 'pdf',
          fileName: 'Annual_Financials_Summary_2025.pdf',
          fileSize: '3.6 MB',
          uploadedBy: 'u1',
          uploadedAt: daysAgo(7, 11),
        },
      ],
      assignees: [
        { userId: 'u2', role: 'reviewer', decision: 'pending' },
      ],
      status: 'in-review',
      createdBy: 'u1',
      createdAt: daysAgo(7, 11),
      updatedAt: daysAgo(7, 11),
    },

    // 8. Social Copy Deck
    {
      id: 'proof8',
      projectId: 'p1',
      folderId: 'f11', // Digital
      name: 'Social Copy Deck',
      currentVersionId: 'pv8-1',
      versions: [
        {
          id: 'pv8-1',
          proofId: 'proof8',
          versionNumber: 1,
          fileType: 'pdf',
          fileName: 'Social_Copy_Deck_Q2.pdf',
          fileSize: '1.9 MB',
          uploadedBy: 'u2',
          uploadedAt: daysAgo(3, 15),
        },
      ],
      assignees: [
        { userId: 'u1', role: 'approver', decision: 'pending' },
        { userId: 'u3', role: 'reviewer', decision: 'pending', dueDate: daysAgo(-7) },
      ],
      status: 'in-review',
      createdBy: 'u2',
      createdAt: daysAgo(3, 15),
      updatedAt: daysAgo(3, 15),
      pipelineId: 'pipe3',
    },
  ];
}

// ── Comments ───────────────────────────────────────────────

export function getInitialComments(): Comment[] {
  return [
    // --- proof1: Q2 Campaign Brief v2 ---
    {
      id: 'c1',
      proofId: 'proof1',
      versionId: 'pv1-2',
      parentId: null,
      userId: 'u3',
      content: 'The efficacy claim on page 3 needs a footnote reference to the Phase III data. Please update before MLR submission.',
      mentions: [],
      isCompleted: false,
      annotation: { type: 'highlight', x: 120, y: 340, width: 380, height: 24, page: 3, color: '#f59e0b' },
      createdAt: daysAgo(7, 9),
    },
    {
      id: 'c2',
      proofId: 'proof1',
      versionId: 'pv1-2',
      parentId: 'c1',
      userId: 'u1',
      content: 'Good catch. @Marcus Rivera can you add the footnote from the claims sheet?',
      mentions: ['u2'],
      isCompleted: false,
      createdAt: daysAgo(7, 10),
    },
    {
      id: 'c3',
      proofId: 'proof1',
      versionId: 'pv1-2',
      parentId: 'c1',
      userId: 'u2',
      content: 'Done -- footnote added referencing Study ANX-301. Uploading v3 shortly.',
      mentions: [],
      isCompleted: true,
      completedBy: 'u1',
      createdAt: daysAgo(6, 14),
    },
    {
      id: 'c4',
      proofId: 'proof1',
      versionId: 'pv1-2',
      parentId: null,
      userId: 'u3',
      content: 'The dosing chart on page 7 still shows the old 200mg regimen. This needs to reflect the updated 150mg dosing from the latest label.',
      mentions: [],
      isCompleted: false,
      annotation: { type: 'box', x: 60, y: 480, width: 420, height: 180, page: 7, color: '#ef4444' },
      createdAt: daysAgo(5, 16),
    },
    {
      id: 'c5',
      proofId: 'proof1',
      versionId: 'pv1-1',
      parentId: null,
      userId: 'u2',
      content: 'Initial layout is ready for review. Key visual on page 1 uses the approved brand photography.',
      mentions: [],
      isCompleted: true,
      completedBy: 'u1',
      createdAt: daysAgo(13, 11),
    },

    // --- proof2: Speaker Deck - Efficacy Data ---
    {
      id: 'c6',
      proofId: 'proof2',
      versionId: 'pv2-1',
      parentId: null,
      userId: 'u1',
      content: 'Slides 4-6 look great. The waterfall plot on slide 5 is very clear. @Dr. Anita Patel can you confirm the p-values are current?',
      mentions: ['u3'],
      isCompleted: false,
      createdAt: daysAgo(9, 14),
    },
    {
      id: 'c7',
      proofId: 'proof2',
      versionId: 'pv2-1',
      parentId: 'c6',
      userId: 'u3',
      content: 'P-values on slide 5 match the published data. However, slide 6 references "median OS" but should say "median PFS" based on the endpoint hierarchy.',
      mentions: [],
      isCompleted: false,
      annotation: { type: 'highlight', x: 200, y: 150, width: 300, height: 20, page: 6, color: '#f59e0b' },
      createdAt: daysAgo(8, 10),
    },
    {
      id: 'c8',
      proofId: 'proof2',
      versionId: 'pv2-1',
      parentId: null,
      userId: 'u3',
      content: 'The ISI on the last slide needs to be updated to match the January 2026 revision. Current text is from the October 2025 version.',
      mentions: [],
      isCompleted: false,
      createdAt: daysAgo(8, 11),
    },
    {
      id: 'c9',
      proofId: 'proof2',
      versionId: 'pv2-1',
      parentId: 'c8',
      userId: 'u2',
      content: 'Pulling the updated ISI now. Will have a revised deck by EOD.',
      mentions: [],
      isCompleted: false,
      createdAt: daysAgo(8, 14),
    },

    // --- proof3: Product Video - 60s Spot ---
    {
      id: 'c10',
      proofId: 'proof3',
      versionId: 'pv3-1',
      parentId: null,
      userId: 'u1',
      content: 'The voiceover timing on the fair balance section feels rushed. Can we extend it by 3-4 seconds?',
      mentions: [],
      isCompleted: true,
      completedBy: 'u2',
      createdAt: daysAgo(10, 14),
    },
    {
      id: 'c11',
      proofId: 'proof3',
      versionId: 'pv3-2',
      parentId: null,
      userId: 'u3',
      content: 'V2 looks much better. Fair balance pacing is appropriate now. Approved from medical review perspective.',
      mentions: [],
      isCompleted: false,
      createdAt: daysAgo(4, 17),
    },
    {
      id: 'c12',
      proofId: 'proof3',
      versionId: 'pv3-2',
      parentId: null,
      userId: 'u1',
      content: 'Approved. Great work @Marcus Rivera -- this is ready for final delivery.',
      mentions: ['u2'],
      isCompleted: false,
      createdAt: daysAgo(4, 14),
    },

    // --- proof4: Claims Reference Sheet ---
    {
      id: 'c13',
      proofId: 'proof4',
      versionId: 'pv4-1',
      parentId: null,
      userId: 'u3',
      content: 'All claims verified against the current PI. Approved.',
      mentions: [],
      isCompleted: false,
      createdAt: daysAgo(9, 13),
    },

    // --- proof5: Updated Label Copy ---
    {
      id: 'c14',
      proofId: 'proof5',
      versionId: 'pv5-1',
      parentId: null,
      userId: 'u1',
      content: 'Routing to Dr. Patel for medical-legal review. @Dr. Anita Patel -- please prioritize this week.',
      mentions: ['u3'],
      isCompleted: false,
      createdAt: daysAgo(7, 11),
    },
    {
      id: 'c15',
      proofId: 'proof5',
      versionId: 'pv5-1',
      parentId: 'c14',
      userId: 'u3',
      content: 'Acknowledged. Will review by Thursday.',
      mentions: [],
      isCompleted: false,
      createdAt: daysAgo(6, 9),
    },

    // --- proof6: Meridian Brand Guide v3 ---
    {
      id: 'c16',
      proofId: 'proof6',
      versionId: 'pv6-1',
      parentId: null,
      userId: 'u4',
      content: 'The color palette section is excellent. Typography choices align well with the new positioning.',
      mentions: [],
      isCompleted: false,
      createdAt: daysAgo(7, 11),
    },
    {
      id: 'c17',
      proofId: 'proof6',
      versionId: 'pv6-1',
      parentId: null,
      userId: 'u4',
      content: 'One minor note: the logo clear-space diagram on page 12 needs a dimension callout.',
      mentions: [],
      isCompleted: true,
      completedBy: 'u2',
      annotation: { type: 'box', x: 80, y: 200, width: 300, height: 250, page: 12, color: '#3b82f6' },
      createdAt: daysAgo(7, 12),
    },

    // --- proof7: Annual Financials Summary ---
    {
      id: 'c18',
      proofId: 'proof7',
      versionId: 'pv7-1',
      parentId: null,
      userId: 'u1',
      content: '@Marcus Rivera please double-check the bar chart formatting on page 4. The legend seems cut off.',
      mentions: ['u2'],
      isCompleted: false,
      annotation: { type: 'box', x: 50, y: 400, width: 500, height: 200, page: 4, color: '#ef4444' },
      createdAt: daysAgo(6, 15),
    },

    // --- proof8: Social Copy Deck ---
    {
      id: 'c19',
      proofId: 'proof8',
      versionId: 'pv8-1',
      parentId: null,
      userId: 'u2',
      content: 'Copy is drafted for LinkedIn, Twitter/X, and Facebook. Character counts are within limits for each platform.',
      mentions: [],
      isCompleted: false,
      createdAt: daysAgo(3, 16),
    },
    {
      id: 'c20',
      proofId: 'proof8',
      versionId: 'pv8-1',
      parentId: 'c19',
      userId: 'u1',
      content: 'Can we add an Instagram variant as well? @Dr. Anita Patel will need to review the abbreviated fair balance for social.',
      mentions: ['u3'],
      isCompleted: false,
      createdAt: daysAgo(2, 10),
    },
    {
      id: 'c21',
      proofId: 'proof8',
      versionId: 'pv8-1',
      parentId: 'c19',
      userId: 'u2',
      content: 'Instagram variant added. Kept copy under 2200 characters with the required safety info.',
      mentions: [],
      isCompleted: false,
      createdAt: daysAgo(2, 14),
    },
  ];
}

// ── Activity Events ────────────────────────────────────────

export function getInitialActivityEvents(): ActivityEvent[] {
  return [
    {
      id: 'ae1',
      type: 'proof-created',
      userId: 'u1',
      proofId: 'proof1',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Keilly Fernandez created "Q2 Campaign Brief v2"',
      createdAt: daysAgo(13, 9),
    },
    {
      id: 'ae2',
      type: 'file-uploaded',
      userId: 'u2',
      proofId: 'proof2',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Marcus Rivera uploaded "Speaker Deck - Efficacy Data" (converted from PPTX)',
      metadata: { convertedFrom: 'pptx' },
      createdAt: daysAgo(10, 11),
    },
    {
      id: 'ae3',
      type: 'file-uploaded',
      userId: 'u2',
      proofId: 'proof3',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Marcus Rivera uploaded "Product Video - 60s Spot" v1',
      createdAt: daysAgo(11, 10),
    },
    {
      id: 'ae4',
      type: 'comment-added',
      userId: 'u3',
      proofId: 'proof1',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Dr. Anita Patel commented on "Q2 Campaign Brief v2"',
      createdAt: daysAgo(7, 9),
    },
    {
      id: 'ae5',
      type: 'mention',
      userId: 'u1',
      proofId: 'proof1',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Keilly Fernandez mentioned Marcus Rivera in "Q2 Campaign Brief v2"',
      metadata: { mentionedUserId: 'u2' },
      createdAt: daysAgo(7, 10),
    },
    {
      id: 'ae6',
      type: 'decision-made',
      userId: 'u2',
      proofId: 'proof1',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Marcus Rivera approved "Q2 Campaign Brief v2"',
      metadata: { decision: 'approved' },
      createdAt: daysAgo(6, 11),
    },
    {
      id: 'ae7',
      type: 'version-added',
      userId: 'u2',
      proofId: 'proof3',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Marcus Rivera uploaded v2 of "Product Video - 60s Spot"',
      createdAt: daysAgo(6, 9),
    },
    {
      id: 'ae8',
      type: 'decision-made',
      userId: 'u3',
      proofId: 'proof1',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Dr. Anita Patel requested changes on "Q2 Campaign Brief v2"',
      metadata: { decision: 'changes-requested' },
      createdAt: daysAgo(5, 16),
    },
    {
      id: 'ae9',
      type: 'decision-made',
      userId: 'u3',
      proofId: 'proof4',
      projectId: 'p2',
      brandId: 'b1',
      message: 'Dr. Anita Patel approved "Claims Reference Sheet"',
      metadata: { decision: 'approved' },
      createdAt: daysAgo(9, 13),
    },
    {
      id: 'ae10',
      type: 'proof-opened',
      userId: 'u3',
      proofId: 'proof5',
      projectId: 'p2',
      brandId: 'b1',
      message: 'Dr. Anita Patel opened "Updated Label Copy"',
      createdAt: daysAgo(6, 8),
    },
    {
      id: 'ae11',
      type: 'decision-made',
      userId: 'u1',
      proofId: 'proof3',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Keilly Fernandez approved "Product Video - 60s Spot" v2',
      metadata: { decision: 'approved' },
      createdAt: daysAgo(4, 14),
    },
    {
      id: 'ae12',
      type: 'decision-made',
      userId: 'u4',
      proofId: 'proof6',
      projectId: 'p4',
      brandId: 'b2',
      message: 'Emily DeCandia approved "Meridian Brand Guide v3"',
      metadata: { decision: 'approved' },
      createdAt: daysAgo(6, 10),
    },
    {
      id: 'ae13',
      type: 'guest-link-created',
      userId: 'u1',
      proofId: 'proof1',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Keilly Fernandez created a guest link for "Q2 Campaign Brief v2"',
      createdAt: daysAgo(5, 10),
    },
    {
      id: 'ae14',
      type: 'proof-created',
      userId: 'u2',
      proofId: 'proof8',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Marcus Rivera created "Social Copy Deck"',
      createdAt: daysAgo(3, 15),
    },
    {
      id: 'ae15',
      type: 'message-sent',
      userId: 'u1',
      proofId: 'proof8',
      projectId: 'p1',
      brandId: 'b1',
      message: 'Keilly Fernandez commented on "Social Copy Deck"',
      createdAt: daysAgo(2, 10),
    },
    {
      id: 'ae16',
      type: 'mention',
      userId: 'u1',
      proofId: 'proof7',
      projectId: 'p5',
      brandId: 'b3',
      message: 'Keilly Fernandez mentioned Marcus Rivera in "Annual Financials Summary"',
      metadata: { mentionedUserId: 'u2' },
      createdAt: daysAgo(6, 15),
    },
  ];
}

// ── Notifications ──────────────────────────────────────────

export function getInitialNotifications(): Notification[] {
  return [
    {
      id: 'n1',
      userId: 'u2',
      type: 'mention',
      title: 'You were mentioned',
      message: 'Keilly Fernandez mentioned you in "Q2 Campaign Brief v2"',
      proofId: 'proof1',
      read: true,
      createdAt: daysAgo(7, 10),
    },
    {
      id: 'n2',
      userId: 'u1',
      type: 'decision',
      title: 'Changes requested',
      message: 'Dr. Anita Patel requested changes on "Q2 Campaign Brief v2"',
      proofId: 'proof1',
      read: true,
      createdAt: daysAgo(5, 16),
    },
    {
      id: 'n3',
      userId: 'u3',
      type: 'assignment',
      title: 'New assignment',
      message: 'You have been assigned as approver on "Updated Label Copy"',
      proofId: 'proof5',
      read: false,
      createdAt: daysAgo(7, 10),
    },
    {
      id: 'n4',
      userId: 'u2',
      type: 'upload',
      title: 'New version uploaded',
      message: 'Marcus Rivera uploaded v2 of "Product Video - 60s Spot"',
      proofId: 'proof3',
      read: true,
      createdAt: daysAgo(6, 9),
    },
    {
      id: 'n5',
      userId: 'u3',
      type: 'mention',
      title: 'You were mentioned',
      message: 'Keilly Fernandez mentioned you in "Speaker Deck - Efficacy Data"',
      proofId: 'proof2',
      read: true,
      createdAt: daysAgo(9, 14),
    },
    {
      id: 'n6',
      userId: 'u2',
      type: 'comment',
      title: 'New comment',
      message: 'Keilly Fernandez commented on "Annual Financials Summary"',
      proofId: 'proof7',
      read: false,
      createdAt: daysAgo(6, 15),
    },
    {
      id: 'n7',
      userId: 'u3',
      type: 'assignment',
      title: 'New assignment',
      message: 'You have been assigned as reviewer on "Social Copy Deck"',
      proofId: 'proof8',
      read: false,
      createdAt: daysAgo(3, 15),
    },
    {
      id: 'n8',
      userId: 'u3',
      type: 'mention',
      title: 'You were mentioned',
      message: 'Keilly Fernandez mentioned you in "Social Copy Deck"',
      proofId: 'proof8',
      read: false,
      createdAt: daysAgo(2, 10),
    },
    {
      id: 'n9',
      userId: 'u1',
      type: 'decision',
      title: 'Proof approved',
      message: 'Dr. Anita Patel approved "Claims Reference Sheet"',
      proofId: 'proof4',
      read: true,
      createdAt: daysAgo(9, 13),
    },
  ];
}

// ── Guest Sessions ─────────────────────────────────────────

export function getInitialGuestSessions(): GuestSession[] {
  return [
    {
      token: 'guest-proof1-v2',
      proofId: 'proof1',
      versionId: 'pv1-2',
      expiresAt: daysAgo(-14), // 2 weeks from now
    },
    {
      token: 'guest-proof2',
      proofId: 'proof2',
      versionId: 'pv2-1',
      expiresAt: daysAgo(-7), // 1 week from now
    },
  ];
}

// ── Upload Links ───────────────────────────────────────────

export function getInitialUploadLinks(): UploadLink[] {
  return [
    {
      token: 'upload-p1-abc123',
      projectId: 'p1',
      createdBy: 'u1',
      createdAt: daysAgo(5, 10),
      expiresAt: daysAgo(-9), // 9 days from now
    },
  ];
}

export function getInitialReviewerGroups(): ReviewerGroup[] {
  return [
    {
      id: 'rg1',
      name: 'Remi Team',
      memberIds: ['u2', 'u3'],
      createdBy: 'u1',
    },
    {
      id: 'rg2',
      name: 'Medical Review Board',
      memberIds: ['u3'],
      createdBy: 'u1',
    },
  ];
}

export function getInitialPipelines(): ReviewPipeline[] {
  return [
    {
      id: 'pipe1',
      proofId: 'proof1',
      steps: [
        {
          order: 1,
          assigneeId: 'u2',
          role: 'reviewer',
          status: 'completed',
          decision: 'approved',
          customMessage: 'Hey Marcus, please review the Q2 Campaign Brief v2 by end of week.',
          notifiedAt: daysAgo(8, 14),
          decidedAt: daysAgo(6, 11),
        },
        {
          order: 2,
          assigneeId: 'u3',
          role: 'approver',
          status: 'completed',
          decision: 'changes-required',
          customMessage: 'Dr. Patel, please review for medical accuracy after Marcus approves.',
          notifiedAt: daysAgo(6, 11),
          decidedAt: daysAgo(5, 16),
        },
      ],
      currentStepIndex: 1,
      status: 'blocked',
      createdAt: daysAgo(8, 14),
      startedAt: daysAgo(8, 14),
    },
    {
      id: 'pipe2',
      proofId: 'proof2',
      steps: [
        {
          order: 1,
          assigneeId: 'u1',
          role: 'reviewer',
          status: 'completed',
          decision: 'approved',
          customMessage: 'Keilly, please review the efficacy data slides.',
          notifiedAt: daysAgo(10, 11),
          decidedAt: daysAgo(7, 15),
        },
        {
          order: 2,
          assigneeId: 'u3',
          role: 'approver',
          status: 'active',
          customMessage: 'Dr. Patel, medical review needed after Keilly signs off.',
          notifiedAt: daysAgo(7, 15),
        },
      ],
      currentStepIndex: 1,
      status: 'in-progress',
      createdAt: daysAgo(10, 11),
      startedAt: daysAgo(10, 11),
    },
    {
      id: 'pipe3',
      proofId: 'proof8',
      steps: [
        {
          order: 1,
          assigneeId: 'u1',
          role: 'approver',
          status: 'active',
          customMessage: 'Keilly, please approve the social copy deck for Q2.',
          notifiedAt: daysAgo(3, 15),
        },
        {
          order: 2,
          assigneeId: 'u3',
          role: 'reviewer',
          status: 'waiting',
          customMessage: 'Dr. Patel, please review the abbreviated fair balance for social.',
        },
      ],
      currentStepIndex: 0,
      status: 'in-progress',
      createdAt: daysAgo(3, 15),
      startedAt: daysAgo(3, 15),
    },
  ];
}

// ── Combined accessor ──────────────────────────────────────

export interface InitialData {
  users: User[];
  brands: Brand[];
  projects: Project[];
  folders: Folder[];
  proofs: Proof[];
  comments: Comment[];
  activityEvents: ActivityEvent[];
  notifications: Notification[];
  guestSessions: GuestSession[];
  uploadLinks: UploadLink[];
  reviewPipelines: ReviewPipeline[];
  reviewerGroups: ReviewerGroup[];
}

export function getInitialData(): InitialData {
  return {
    users: getInitialUsers(),
    brands: getInitialBrands(),
    projects: getInitialProjects(),
    folders: getInitialFolders(),
    proofs: getInitialProofs(),
    comments: getInitialComments(),
    activityEvents: getInitialActivityEvents(),
    notifications: getInitialNotifications(),
    guestSessions: getInitialGuestSessions(),
    uploadLinks: getInitialUploadLinks(),
    reviewPipelines: getInitialPipelines(),
    reviewerGroups: getInitialReviewerGroups(),
  };
}
