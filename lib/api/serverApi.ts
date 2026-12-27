import { cookies } from 'next/headers';
import { api } from './api';
import type { Note } from '@/types/note';
import type { User } from '@/types/user';
import type { FetchNotesParams, FetchNotesResponse } from './clientApi';
import { AxiosResponse } from 'axios';

async function getCookieHeader(): Promise<{ Cookie: string }> {
  const cookieStore = await cookies();
  const cookieString = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join('; ');
  return { Cookie: cookieString };
}

export async function fetchNotes(params: FetchNotesParams = {}): Promise<FetchNotesResponse> {
  const headers = await getCookieHeader();
  const { data } = await api.get<FetchNotesResponse>('/notes', {
    params: {
      ...params,
      perPage: 12,
    },
    headers,
  });
  return data;
}

export async function fetchNoteById(id: string): Promise<Note> {
  const headers = await getCookieHeader();
  const { data } = await api.get<Note>(`/notes/${id}`, { headers });
  return data;
}

export async function getMe(): Promise<User> {
  const headers = await getCookieHeader();
  const { data } = await api.get<User>('/users/me', { headers });
  return data;
}

export async function checkSession(): Promise<AxiosResponse<User | null>> {
  const headers = await getCookieHeader();
  return api.get<User | null>('/auth/session', { headers });
}