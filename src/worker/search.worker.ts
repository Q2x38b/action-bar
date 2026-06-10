import { expose } from 'comlink';
import { searchLocal } from '../engine/engine';

const api = { search: searchLocal };

export type SearchWorkerApi = typeof api;

expose(api);
