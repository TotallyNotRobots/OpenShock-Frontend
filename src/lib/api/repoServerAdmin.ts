import { PUBLIC_REPO_SERVER_URL } from '$env/static/public';

const BASE_URL = PUBLIC_REPO_SERVER_URL.replace(/\/+$/, '');

// ── Types ──────────────────────────────────────────────────────────────

export interface FirmwareVersionSummary {
  version: string;
  channel: string;
  releaseDate: string;
}

export interface FirmwareArtifactDto {
  type: string;
  url: string;
  sha256Hash: string;
  fileSize: number;
}

export interface FirmwareReleaseNoteDto {
  type: string;
  title?: string;
  content: string;
}

export interface FirmwareVersionResponse {
  version: string;
  channel: string;
  releaseDate: string;
  commitHash: string;
  releaseUrl?: string;
  artifacts: Record<string, FirmwareArtifactDto[]>;
  releaseNotes: FirmwareReleaseNoteDto[];
}

export interface FirmwareBoardDto {
  id: string;
  name: string;
  chipId: string;
  chipName: string;
  discontinued: boolean;
}

export interface FirmwareChipDto {
  id: string;
  name: string;
  architecture?: string;
}

export interface CreateFirmwareBoardRequest {
  name: string;
  chipId: string;
  requiredArtifactTypes?: string[];
}

export interface CreateFirmwareChipRequest {
  name: string;
  architecture?: string;
}

// ── V1 Desktop Module Types ────────────────────────────────────────────

export interface ModuleVersion {
  url: string;
  sha256Hash: string;
  changelogUrl?: string;
  releaseUrl?: string;
}

export interface Module {
  name: string;
  description: string;
  sourceUrl?: string;
  iconUrl?: string;
  versions: Record<string, ModuleVersion>;
}

export interface Repository {
  name: string;
  id: string;
  author: string;
  homepage?: string;
  modules: Record<string, Module>;
}

export interface CreateModuleRequest {
  name: string;
  description: string;
  sourceUrl?: string;
  iconUrl?: string;
}

// ── Helpers ────────────────────────────────────────────────────────────

async function repoFetch(path: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(`${BASE_URL}${path}`, options);
  if (!response.ok) {
    const contentType = response.headers.get('Content-Type');
    if (contentType?.startsWith('application/problem+json')) {
      const problem = await response.json();
      throw new Error(problem.title || `Error ${response.status}`);
    }
    throw new Error(`Repository server error: ${response.status} ${response.statusText}`);
  }
  return response;
}

async function repoAdminFetch(
  path: string,
  token: string,
  options: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(options.headers);
  headers.set('Authorization', token);
  return repoFetch(path, { ...options, headers });
}

// ── V2 Firmware Public Endpoints ───────────────────────────────────────

export async function listVersions(channel?: string): Promise<FirmwareVersionSummary[]> {
  const params = channel ? `?channel=${encodeURIComponent(channel)}` : '';
  const response = await repoFetch(`/v2/firmware/versions${params}`);
  return response.json();
}

export async function getVersion(version: string): Promise<FirmwareVersionResponse> {
  const response = await repoFetch(
    `/v2/firmware/versions/${encodeURIComponent(version)}`
  );
  return response.json();
}

export async function listBoards(
  chipId?: string,
  includeDiscontinued = false
): Promise<FirmwareBoardDto[]> {
  const params = new URLSearchParams();
  if (chipId) params.set('chipId', chipId);
  if (includeDiscontinued) params.set('includeDiscontinued', 'true');
  const query = params.toString();
  const response = await repoFetch(`/v2/firmware/boards${query ? `?${query}` : ''}`);
  return response.json();
}

export async function listChips(): Promise<FirmwareChipDto[]> {
  const response = await repoFetch('/v2/firmware/chips');
  return response.json();
}

// ── V2 Firmware Admin Endpoints ────────────────────────────────────────

export async function deleteVersion(token: string, version: string): Promise<void> {
  await repoAdminFetch(
    `/v2/firmware/admin/versions/${encodeURIComponent(version)}`,
    token,
    { method: 'DELETE' }
  );
}

export async function upsertBoard(
  token: string,
  boardId: string,
  request: CreateFirmwareBoardRequest
): Promise<void> {
  await repoAdminFetch(
    `/v2/firmware/admin/boards/${encodeURIComponent(boardId)}`,
    token,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    }
  );
}

export async function discontinueBoard(token: string, boardId: string): Promise<void> {
  await repoAdminFetch(
    `/v2/firmware/admin/boards/${encodeURIComponent(boardId)}/discontinue`,
    token,
    { method: 'PATCH' }
  );
}

export async function deleteBoard(token: string, boardId: string): Promise<void> {
  await repoAdminFetch(
    `/v2/firmware/admin/boards/${encodeURIComponent(boardId)}`,
    token,
    { method: 'DELETE' }
  );
}

export async function upsertChip(
  token: string,
  chipId: string,
  request: CreateFirmwareChipRequest
): Promise<void> {
  await repoAdminFetch(
    `/v2/firmware/admin/chips/${encodeURIComponent(chipId)}`,
    token,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    }
  );
}

export async function deleteChip(token: string, chipId: string): Promise<void> {
  await repoAdminFetch(
    `/v2/firmware/admin/chips/${encodeURIComponent(chipId)}`,
    token,
    { method: 'DELETE' }
  );
}

// ── V1 Desktop Module Public Endpoints ─────────────────────────────────

export async function getRepository(): Promise<Repository> {
  const response = await repoFetch('/v1/');
  return response.json();
}

// ── V1 Desktop Module Admin Endpoints ──────────────────────────────────

export async function upsertModule(
  token: string,
  moduleId: string,
  request: CreateModuleRequest
): Promise<void> {
  await repoAdminFetch(`/v1/admin/modules/${encodeURIComponent(moduleId)}`, token, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
}

export async function deleteModule(token: string, moduleId: string): Promise<void> {
  await repoAdminFetch(`/v1/admin/modules/${encodeURIComponent(moduleId)}`, token, {
    method: 'DELETE',
  });
}

export async function deleteModuleVersion(
  token: string,
  moduleId: string,
  moduleVersion: string
): Promise<void> {
  await repoAdminFetch(
    `/v1/admin/modules/${encodeURIComponent(moduleId)}/versions/${encodeURIComponent(moduleVersion)}`,
    token,
    { method: 'DELETE' }
  );
}
