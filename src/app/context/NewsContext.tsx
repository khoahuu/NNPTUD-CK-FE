import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../../lib/api';

export interface News {
  id: string | number;
  title: string;
  summary?: string;
  content: string;
  image_url?: string;
  image?: string;
  published_at: string;
}

interface NewsContextType {
  news: News[];
  total: number;
  loading: boolean;
  error: string | null;
  fetchNews: (limit: number, offset: number) => Promise<void>;
  getNewsById: (id: string | number) => Promise<News | null>;
  addNews: (data: Omit<News, 'id'>, file?: File) => Promise<void>;
  updateNews: (id: string | number, data: Partial<Omit<News, 'id'>>, file?: File) => Promise<void>;
  deleteNews: (id: string | number) => Promise<void>;
}

const NewsContext = createContext<NewsContextType | undefined>(undefined);

export function NewsProvider({ children }: { children: React.ReactNode }) {
  const [news, setNews] = useState<News[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = async (limit: number, offset: number) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (limit) params.append('limit', String(limit));
      if (offset) params.append('offset', String(offset));
      
      const response = await api.get<{ success: boolean; data: News[]; total: number }>(
        `/news?${params.toString()}`
      );
      setNews(response.data);
      setTotal(response.total);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch news');
    } finally {
      setLoading(false);
    }
  };

  const getNewsById = async (id: string | number): Promise<News | null> => {
    try {
      const response = await api.get<{ success: boolean; data: News }>(`/news/${id}`);
      return response.data;
    } catch (err: any) {
      throw new Error(err.message || 'Failed to fetch news');
    }
  };

  const addNews = async (data: Omit<News, 'id'>, file?: File) => {
    try {
      if (file) {
        const formData = new FormData();
        formData.append('title', data.title);
        formData.append('summary', data.summary || '');
        formData.append('content', data.content);
        formData.append('published_at', data.published_at);
        formData.append('image', file);
        await api.postForm('/news', formData);
      } else {
        await api.post('/news', data);
      }
    } catch (err: any) {
      throw new Error(err.message || 'Failed to create news');
    }
  };

  const updateNews = async (id: string | number, data: Partial<Omit<News, 'id'>>, file?: File) => {
    try {
      if (file) {
        const formData = new FormData();
        if (data.title) formData.append('title', data.title);
        if (data.summary !== undefined) formData.append('summary', data.summary);
        if (data.content) formData.append('content', data.content);
        if (data.published_at) formData.append('published_at', data.published_at);
        formData.append('image', file);
        await api.postForm(`/news/${id}`, formData);
      } else {
        await api.patch(`/news/${id}`, data);
      }
    } catch (err: any) {
      throw new Error(err.message || 'Failed to update news');
    }
  };

  const deleteNews = async (id: string | number) => {
    try {
      await api.delete(`/news/${id}`);
    } catch (err: any) {
      throw new Error(err.message || 'Failed to delete news');
    }
  };

  return (
    <NewsContext.Provider
      value={{
        news,
        total,
        loading,
        error,
        fetchNews,
        getNewsById,
        addNews,
        updateNews,
        deleteNews,
      }}
    >
      {children}
    </NewsContext.Provider>
  );
}

export function useNews() {
  const context = useContext(NewsContext);
  if (context === undefined) {
    throw new Error('useNews must be used within a NewsProvider');
  }
  return context;
}
