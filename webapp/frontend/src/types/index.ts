export interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'student';
    created_at?: string;
}

export interface AuthResponse {
    success: boolean;
    token: string;
    user: User;
}

export interface ApiResponse<T = any> {
    success: boolean;
    data: T;
    message?: string;
}

export interface Course {
    id: number;
    title: string;
    description: string;
    thumbnail?: string;
    instructor_name: string;
    price: number;
    duration?: string;
    level?: string;
    category?: string;
    created_at: string;
    updated_at: string;
    enrollment_count?: number;
    lecture_count?: number;
}
