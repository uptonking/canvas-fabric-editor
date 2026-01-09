// API service for fetching templates from Vue demo backend
// Based on Vue demo API structure

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://github.kuaitu.cc/api';

export interface TemplateTypeResponse {
  data: Array<{
    id: number;
    attributes: {
      name: string;
      sort: number;
      createdAt: string;
      updatedAt: string;
      publishedAt: string;
    };
  }>;
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface TemplateResponse {
  data: Array<{
    id: number;
    attributes: {
      name: string;
      img: {
        data: {
          id: number;
          attributes: {
            name: string;
            url: string;
            formats?: {
              small?: { url: string };
              thumbnail?: { url: string };
            };
          };
        };
      };
    };
  }>;
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface TemplateDetailResponse {
  data: {
    id: number;
    attributes: {
      name: string;
      desc: string | null;
      json: any;
      sort: number;
      price: number | null;
      proInfo: any | null;
      createdAt: string;
      updatedAt: string;
      publishedAt: string;
    };
  };
  meta: Record<string, unknown>;
}

// Get template types/categories
export async function getTemplateTypes(): Promise<TemplateTypeResponse> {
  const response = await fetch(`${API_BASE_URL}/templ-types?pagination[pageSize]=200`);
  if (!response.ok) {
    throw new Error(`Failed to fetch template types: ${response.statusText}`);
  }
  return response.json();
}

// Get template list by type
export async function getTemplates(params: {
  page?: number;
  pageSize?: number;
  typeId?: number;
  searchKeyword?: string;
}): Promise<TemplateResponse> {
  const { page = 1, pageSize = 10, typeId, searchKeyword } = params;

  const queryParams = new URLSearchParams({
    'populate[img]': '*',
    'fields[0]': 'name',
    'pagination[page]': page.toString(),
    'pagination[pageSize]': pageSize.toString(),
  });

  if (typeId) {
    queryParams.append('filters[templ_type][$eq]', typeId.toString());
  }

  if (searchKeyword) {
    queryParams.append('filters[name][$containsi]', searchKeyword);
  }

  const response = await fetch(`${API_BASE_URL}/templs?${queryParams.toString()}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch templates: ${response.statusText}`);
  }
  return response.json();
}

// Get template detail by ID
export async function getTemplateDetail(id: number): Promise<TemplateDetailResponse> {
  const response = await fetch(`${API_BASE_URL}/templs/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch template detail: ${response.statusText}`);
  }
  return response.json();
}

// Helper function to get preview URL from template image data
export function getPreviewUrl(imgData: TemplateResponse['data'][0]['attributes']['img']): string {
  const baseUrl = API_BASE_URL.replace('/api', '');
  const attributes = imgData?.data?.attributes;

  if (!attributes) return '';

  // Try to use small format first, then thumbnail, then original
  if (attributes.formats?.small?.url) {
    return `${baseUrl}${attributes.formats.small.url}`;
  }
  if (attributes.formats?.thumbnail?.url) {
    return `${baseUrl}${attributes.formats.thumbnail.url}`;
  }
  if (attributes.url) {
    return `${baseUrl}${attributes.url}`;
  }

  return '';
}
