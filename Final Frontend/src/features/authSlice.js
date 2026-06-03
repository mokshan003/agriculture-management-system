import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../services/api';
import { jwtDecode } from 'jwt-decode';

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const response = await API.post('/auth/login', credentials);
    localStorage.setItem('token', response.data.token);
    console.log('Login response user:', response.data.user);
    return { token: response.data.token, user: response.data.user };
  } catch (err) {
    console.error('Login error:', err.response?.data);
    return rejectWithValue(err.response?.data || { message: 'Failed to login' });
  }
});

export const register = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
  try {
    const response = await API.post('/auth/register', userData);
    localStorage.setItem('token', response.data.token);
    console.log('Register response user:', response.data.user);
    return { token: response.data.token, user: response.data.user };
  } catch (err) {
    console.error('Register error:', err.response?.data);
    return rejectWithValue(err.response?.data || { message: 'Failed to register' });
  }
});

// export const checkAuth = createAsyncThunk('auth/checkAuth', async (_, { rejectWithValue }) => {
//   try {
//     const token = localStorage.getItem('buyerToken');
//     if (!token) {
//       throw new Error('No token found');
//     }
//     const user = jwtDecode(token);
//     console.log('checkAuth user:', user);
//     return { token, user: { id: user.id, role: user.role } }; // Normalize user object
//   } catch (err) {
//     console.error('checkAuth error:', err.message);
//     localStorage.removeItem('token');
//     return rejectWithValue({ message: 'Invalid or expired token' });
//   }
// });
export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      // Try each token type in order
      const buyerToken = localStorage.getItem('buyerToken');
      const sellerToken = localStorage.getItem('sellerToken');
      const adminToken = localStorage.getItem('adminToken');

      let token = buyerToken || sellerToken || adminToken;

      if (!token) throw new Error('No token found');

      // Decode token
      const user = jwtDecode(token);
      console.log('Decoded user:', user);

      // Detect role based on which token was found
      let role = 'buyer';
      if (sellerToken) role = 'seller';
      if (adminToken) role = 'admin';

      return {
        token,
        user: { id: user.id, role }
      };
    } catch (err) {
      console.error('checkAuth error:', err.message);

      // Clean all tokens (for safety)
      localStorage.removeItem('buyerToken');
      localStorage.removeItem('sellerToken');
      localStorage.removeItem('adminToken');

      return rejectWithValue({ message: 'Invalid or expired token' });
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: localStorage.getItem('buyerToken') || null,
    status: 'idle',
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
      localStorage.removeItem('buyerToken');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        console.log('login.fulfilled state.user:', action.payload.user);
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload.message || 'Login failed';
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        console.log('register.fulfilled state.user:', action.payload.user);
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload.message || 'Registration failed';
      })
      .addCase(checkAuth.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        console.log('checkAuth.fulfilled state.user:', action.payload.user);
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.status = 'failed';
        state.user = null;
        state.token = null;
        state.error = action.payload.message || 'Auth check failed';
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;