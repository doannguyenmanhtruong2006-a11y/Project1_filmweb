--
-- PostgreSQL database dump
--

\restrict jClDEqurQJWA3GuVpcXQIbgcyloT5E4A4PRv2MsKMyqM3pIMJeFgy3hQNsFQZKI

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: bookmarks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bookmarks (
    user_id integer NOT NULL,
    movie_id integer NOT NULL
);


--
-- Name: episodes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.episodes (
    id integer NOT NULL,
    movie_id integer,
    episode_number integer,
    video_url character varying(255)
);


--
-- Name: episodes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.episodes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: episodes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.episodes_id_seq OWNED BY public.episodes.id;


--
-- Name: genres; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.genres (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    deleted_at timestamp(3) without time zone,
    is_deleted boolean DEFAULT false
);


--
-- Name: genres_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.genres_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: genres_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.genres_id_seq OWNED BY public.genres.id;


--
-- Name: movie_genres; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.movie_genres (
    movie_id integer NOT NULL,
    genre_id integer NOT NULL
);


--
-- Name: movies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.movies (
    id integer NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    thumbnail_url character varying(255),
    release_year integer,
    view_count integer DEFAULT 0,
    age_rating character varying(10),
    country character varying(50),
    director character varying(100),
    duration_min integer,
    imdb_score double precision,
    deleted_at timestamp(3) without time zone,
    is_deleted boolean DEFAULT false,
    trailer_url character varying(500)
);


--
-- Name: movies_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.movies_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: movies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.movies_id_seq OWNED BY public.movies.id;


--
-- Name: reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reviews (
    id integer NOT NULL,
    user_id integer NOT NULL,
    movie_id integer NOT NULL,
    rating integer DEFAULT 5 NOT NULL,
    comment text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reviews_id_seq OWNED BY public.reviews.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(255),
    email character varying(255) NOT NULL,
    password character varying(255) NOT NULL,
    role character varying(50) DEFAULT 'USER'::character varying,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp(3) without time zone,
    is_deleted boolean DEFAULT false
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: episodes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.episodes ALTER COLUMN id SET DEFAULT nextval('public.episodes_id_seq'::regclass);


--
-- Name: genres id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.genres ALTER COLUMN id SET DEFAULT nextval('public.genres_id_seq'::regclass);


--
-- Name: movies id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movies ALTER COLUMN id SET DEFAULT nextval('public.movies_id_seq'::regclass);


--
-- Name: reviews id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews ALTER COLUMN id SET DEFAULT nextval('public.reviews_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: bookmarks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.bookmarks (user_id, movie_id) FROM stdin;
1	153
1	152
1	155
1	154
\.


--
-- Data for Name: episodes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.episodes (id, movie_id, episode_number, video_url) FROM stdin;
3	12	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
4	13	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
5	13	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
6	13	3	https://www.w3schools.com/html/mov_bbb.mp4
7	14	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
8	15	1	https://www.w3schools.com/html/mov_bbb.mp4
9	15	2	https://vjs.zencdn.net/v/oceans.mp4
11	16	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
12	16	3	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
13	17	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
14	18	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
15	18	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
17	19	2	https://www.w3schools.com/html/mov_bbb.mp4
18	19	3	https://vjs.zencdn.net/v/oceans.mp4
19	20	1	https://www.w3schools.com/html/mov_bbb.mp4
20	21	1	https://vjs.zencdn.net/v/oceans.mp4
21	21	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
22	22	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
23	22	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
24	22	3	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
25	23	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
26	24	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
27	24	2	https://www.w3schools.com/html/mov_bbb.mp4
28	25	1	https://www.w3schools.com/html/mov_bbb.mp4
29	25	2	https://vjs.zencdn.net/v/oceans.mp4
30	25	3	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
31	26	1	https://vjs.zencdn.net/v/oceans.mp4
32	27	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
33	27	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
34	28	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
35	28	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
36	28	3	https://www.w3schools.com/html/mov_bbb.mp4
37	29	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
38	30	1	https://www.w3schools.com/html/mov_bbb.mp4
39	30	2	https://vjs.zencdn.net/v/oceans.mp4
40	31	1	https://vjs.zencdn.net/v/oceans.mp4
41	31	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
42	31	3	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
43	52	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
44	53	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
45	53	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
46	54	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
47	54	2	https://www.w3schools.com/html/mov_bbb.mp4
48	54	3	https://vjs.zencdn.net/v/oceans.mp4
49	55	1	https://www.w3schools.com/html/mov_bbb.mp4
50	56	1	https://vjs.zencdn.net/v/oceans.mp4
51	56	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
52	57	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
53	57	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
54	57	3	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
55	58	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
56	59	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
57	59	2	https://www.w3schools.com/html/mov_bbb.mp4
58	60	1	https://www.w3schools.com/html/mov_bbb.mp4
59	60	2	https://vjs.zencdn.net/v/oceans.mp4
60	60	3	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
61	61	1	https://vjs.zencdn.net/v/oceans.mp4
62	62	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
63	62	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
64	63	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
65	63	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
66	63	3	https://www.w3schools.com/html/mov_bbb.mp4
67	64	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
68	65	1	https://www.w3schools.com/html/mov_bbb.mp4
69	65	2	https://vjs.zencdn.net/v/oceans.mp4
70	66	1	https://vjs.zencdn.net/v/oceans.mp4
71	66	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
72	66	3	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
73	67	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
74	68	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
75	68	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
76	69	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
77	69	2	https://www.w3schools.com/html/mov_bbb.mp4
78	69	3	https://vjs.zencdn.net/v/oceans.mp4
79	70	1	https://www.w3schools.com/html/mov_bbb.mp4
80	71	1	https://vjs.zencdn.net/v/oceans.mp4
81	71	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
82	72	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
10	16	1	https://www.youtube.com/watch?v=JfVOs4VSpmA
16	19	1	https://www.youtube.com/watch?v=xLnmnGNnQIo
1	11	1	https://www.youtube.com/watch?v=YoHD9XEInc0
83	72	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
84	72	3	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
85	73	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
86	74	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
87	74	2	https://www.w3schools.com/html/mov_bbb.mp4
88	75	1	https://www.w3schools.com/html/mov_bbb.mp4
89	75	2	https://vjs.zencdn.net/v/oceans.mp4
90	75	3	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
91	76	1	https://vjs.zencdn.net/v/oceans.mp4
92	77	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
93	77	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
94	78	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
95	78	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
96	78	3	https://www.w3schools.com/html/mov_bbb.mp4
97	79	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
98	80	1	https://www.w3schools.com/html/mov_bbb.mp4
99	80	2	https://vjs.zencdn.net/v/oceans.mp4
100	81	1	https://vjs.zencdn.net/v/oceans.mp4
101	81	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
102	81	3	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
103	82	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
104	83	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
105	83	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
106	84	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
107	84	2	https://www.w3schools.com/html/mov_bbb.mp4
108	84	3	https://vjs.zencdn.net/v/oceans.mp4
109	85	1	https://www.w3schools.com/html/mov_bbb.mp4
110	86	1	https://vjs.zencdn.net/v/oceans.mp4
111	86	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
112	87	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
113	87	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
114	87	3	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
115	88	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
116	89	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
117	89	2	https://www.w3schools.com/html/mov_bbb.mp4
118	90	1	https://www.w3schools.com/html/mov_bbb.mp4
119	90	2	https://vjs.zencdn.net/v/oceans.mp4
120	90	3	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
121	91	1	https://vjs.zencdn.net/v/oceans.mp4
122	92	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
123	92	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
124	93	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
125	93	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
126	93	3	https://www.w3schools.com/html/mov_bbb.mp4
127	94	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
128	95	1	https://www.w3schools.com/html/mov_bbb.mp4
129	95	2	https://vjs.zencdn.net/v/oceans.mp4
130	96	1	https://vjs.zencdn.net/v/oceans.mp4
131	96	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
132	96	3	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
133	97	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
134	98	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
135	98	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
136	99	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
137	99	2	https://www.w3schools.com/html/mov_bbb.mp4
138	99	3	https://vjs.zencdn.net/v/oceans.mp4
139	100	1	https://www.w3schools.com/html/mov_bbb.mp4
140	101	1	https://vjs.zencdn.net/v/oceans.mp4
141	101	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
142	102	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
143	102	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
144	102	3	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
145	103	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
146	104	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
147	104	2	https://www.w3schools.com/html/mov_bbb.mp4
148	105	1	https://www.w3schools.com/html/mov_bbb.mp4
149	105	2	https://vjs.zencdn.net/v/oceans.mp4
150	105	3	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
151	106	1	https://vjs.zencdn.net/v/oceans.mp4
152	107	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
153	107	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
154	108	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
155	108	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
156	108	3	https://www.w3schools.com/html/mov_bbb.mp4
157	109	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
158	110	1	https://www.w3schools.com/html/mov_bbb.mp4
159	110	2	https://vjs.zencdn.net/v/oceans.mp4
160	111	1	https://vjs.zencdn.net/v/oceans.mp4
161	111	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
162	111	3	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
163	112	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
164	113	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
165	113	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
166	114	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
167	114	2	https://www.w3schools.com/html/mov_bbb.mp4
168	114	3	https://vjs.zencdn.net/v/oceans.mp4
169	115	1	https://www.w3schools.com/html/mov_bbb.mp4
170	116	1	https://vjs.zencdn.net/v/oceans.mp4
171	116	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
172	117	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
173	117	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
174	117	3	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
175	118	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
176	119	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
177	119	2	https://www.w3schools.com/html/mov_bbb.mp4
178	120	1	https://www.w3schools.com/html/mov_bbb.mp4
179	120	2	https://vjs.zencdn.net/v/oceans.mp4
180	120	3	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
181	121	1	https://vjs.zencdn.net/v/oceans.mp4
182	122	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
183	122	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
184	123	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
185	123	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
186	123	3	https://www.w3schools.com/html/mov_bbb.mp4
187	124	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
188	125	1	https://www.w3schools.com/html/mov_bbb.mp4
189	125	2	https://vjs.zencdn.net/v/oceans.mp4
190	126	1	https://vjs.zencdn.net/v/oceans.mp4
191	126	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
192	126	3	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
193	127	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
194	128	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
195	128	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
199	130	1	https://www.w3schools.com/html/mov_bbb.mp4
200	131	1	https://vjs.zencdn.net/v/oceans.mp4
201	131	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
202	132	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
203	132	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
204	132	3	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
205	133	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
206	134	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
207	134	2	https://www.w3schools.com/html/mov_bbb.mp4
208	135	1	https://www.w3schools.com/html/mov_bbb.mp4
209	135	2	https://vjs.zencdn.net/v/oceans.mp4
210	135	3	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
211	136	1	https://vjs.zencdn.net/v/oceans.mp4
212	137	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
213	137	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
214	138	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
215	138	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
216	138	3	https://www.w3schools.com/html/mov_bbb.mp4
217	139	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
218	140	1	https://www.w3schools.com/html/mov_bbb.mp4
219	140	2	https://vjs.zencdn.net/v/oceans.mp4
220	141	1	https://vjs.zencdn.net/v/oceans.mp4
221	141	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
222	141	3	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
223	142	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
224	143	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
225	143	2	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
226	144	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
227	144	2	https://www.w3schools.com/html/mov_bbb.mp4
228	144	3	https://vjs.zencdn.net/v/oceans.mp4
229	145	1	https://www.w3schools.com/html/mov_bbb.mp4
230	146	1	https://vjs.zencdn.net/v/oceans.mp4
231	146	2	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
232	147	1	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
233	147	2	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
234	147	3	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
235	148	1	https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
236	149	1	https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8
237	149	2	https://www.w3schools.com/html/mov_bbb.mp4
238	150	1	https://www.w3schools.com/html/mov_bbb.mp4
239	150	2	https://vjs.zencdn.net/v/oceans.mp4
240	150	3	https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4
197	129	2	https://media.w3.org/2010/05/sintel/trailer.mp4
196	129	1	https://www.youtube.com/watch?v=ByXuk9QqQkk
198	129	3	https://vjs.zencdn.net/v/oceans.mp4
2	12	1	https://www.youtube.com/watch?v=EXeTwQWrcwY
248	153	1	http://localhost:5000/videos/1796410542599_Xem_Phim_Conan_Movie_26__2023__Vietsub___L___ng_Ti___ng_Full_HD_-_AnimeVsub.mp4
250	152	1	http://localhost:5000/videos/1796411805319_Xem_Phim_Naruto-_Tr___n_Chi___n_Cu___i_C__ng__2014__Vietsub_Full_HD_-_AnimeVsub.mp4
251	154	1	http://localhost:5000/videos/1796412916853_Xem_Phim_Aot_Ss4_T___p_30_Vietsub_Online_HD_-_AnimeVsub.mp4
252	154	2	http://localhost:5000/videos/1796412929734_Xem_Phim_Aot_Ss4_T___p_31_Vietsub_Online_HD_-_AnimeVsub.mp4
253	155	1	http://localhost:5000/videos/1796413528615_Xem_Phim_Ch___Thu___t_H___i_Chi___n_0-_Tr_____ng_Chuy__n_Ch___Thu___t_Tokyo_T___p_1_Vietsub_Online_HD_-_AnimeVsub.mp4
\.


--
-- Data for Name: genres; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.genres (id, name, deleted_at, is_deleted) FROM stdin;
28	Phim Hành Động	\N	f
16	Phim Hoạt Hình	\N	f
35	Phim Hài	\N	f
80	Phim Hình Sự	\N	f
99	Phim Tài Liệu	\N	f
18	Phim Chính Kịch	\N	f
10751	Phim Gia Đình	\N	f
14	Phim Giả Tượng	\N	f
36	Phim Lịch Sử	\N	f
27	Phim Kinh Dị	\N	f
10402	Phim Nhạc	\N	f
9648	Phim Bí Ẩn	\N	f
10749	Phim Lãng Mạn	\N	f
878	Phim Khoa Học Viễn Tưởng	\N	f
10770	Chương Trình Truyền Hình	\N	f
53	Phim Gây Cấn	\N	f
10752	Phim Chiến Tranh	\N	f
37	Phim Miền Tây	\N	f
1	Anime	\N	f
\.


--
-- Data for Name: movie_genres; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.movie_genres (movie_id, genre_id) FROM stdin;
12	28
12	53
12	80
13	16
13	14
14	878
14	9648
14	28
15	28
15	53
15	27
16	878
16	28
17	27
17	878
18	10749
18	53
19	10751
19	16
19	10402
20	27
20	28
20	10752
20	14
20	53
21	9648
21	53
22	53
23	28
23	14
24	27
24	35
24	14
25	18
25	27
25	9648
26	53
26	18
26	80
27	27
27	14
27	9648
28	28
28	53
29	28
29	53
29	878
30	27
30	53
31	27
31	53
31	878
52	18
52	10752
53	27
53	53
54	18
55	28
55	53
56	878
56	28
57	53
57	18
58	35
58	10751
58	16
59	27
59	53
60	28
60	35
61	14
61	16
61	10751
62	35
63	878
63	53
64	27
65	53
65	80
66	27
67	10749
67	14
67	35
68	16
68	14
68	35
68	10751
69	28
69	53
70	16
70	10751
70	35
71	28
71	53
72	10749
72	18
72	36
73	27
74	27
75	28
75	35
76	28
76	14
77	53
77	18
77	28
77	80
78	878
79	99
80	27
80	53
80	9648
81	10751
81	14
81	35
82	16
82	10751
82	14
82	27
83	878
83	53
84	27
84	53
84	28
85	16
85	35
85	10751
86	28
86	53
86	27
87	53
88	27
89	878
89	28
90	18
90	878
91	16
91	14
91	28
91	10751
92	27
92	9648
92	878
93	28
93	53
94	27
94	28
94	878
95	878
95	27
95	28
96	10749
96	14
96	16
97	27
97	28
97	53
98	878
99	35
99	18
100	878
100	9648
100	53
101	16
101	35
101	10751
101	14
102	28
102	878
103	10749
104	28
104	35
104	878
105	18
105	80
106	53
106	27
107	53
108	35
108	18
109	28
109	27
109	878
110	18
110	80
110	53
110	28
111	16
111	14
111	28
112	878
112	14
113	35
113	18
113	53
114	878
115	27
116	18
116	36
116	10752
117	28
117	878
117	80
118	35
119	10749
119	18
120	14
121	35
122	28
122	878
123	878
123	18
123	53
124	14
124	28
125	28
125	18
126	27
126	35
126	53
127	27
128	18
128	80
129	16
129	10751
129	14
130	10402
130	18
131	35
131	18
132	14
132	28
133	53
133	18
134	14
134	18
134	35
135	27
136	28
136	27
137	16
137	14
137	10751
137	35
138	28
138	53
75	53
139	35
139	80
139	53
140	18
140	10749
141	18
141	10749
142	53
143	878
143	27
143	28
144	10749
144	14
144	35
145	27
146	16
146	35
146	9648
146	10751
147	10749
147	18
147	35
148	27
148	35
148	53
148	28
149	10752
149	10749
149	10402
150	16
150	18
150	9648
150	14
11	28
11	878
11	80
80	10749
80	18
114	16
114	10751
127	53
152	1
153	1
153	16
153	80
154	1
154	28
154	53
155	1
155	53
155	28
\.


--
-- Data for Name: movies; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.movies (id, title, description, thumbnail_url, release_year, view_count, age_rating, country, director, duration_min, imdb_score, deleted_at, is_deleted, trailer_url) FROM stdin;
14	Hope: Vùng Tử Địa	Tại Hope Harbor, một ngôi làng hẻo lánh nằm gần khu vực phi quân sự, cảnh sát trưởng Bum-seok đã nhận được tin báo khẩn cấp từ người dân địa phương về sự xuất hiện của một con hổ. Khi cả ngôi làng chìm trong hoảng loạn, Bum-seok ngỡ ngàng khi phát hiện một sự thật nằm ngoài sức tưởng tượng của con người.	https://image.tmdb.org/t/p/w500/yY5GFSFM4eQknenk2oCoC19EeF5.jpg	2026	0	R	South Korea	나홍진	157	6.7	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
17	Vùng Đất Quỷ Dữ	Người chuyển phát nhanh y tế Bryan vô tình thấy mình đang chiến đấu để sinh tồn khi một đêm kinh hoàng định mệnh ập xuống xung quanh anh trong hỗn loạn.	https://image.tmdb.org/t/p/w500/jlFMvLuzjwt7aI1QVtiNVnFHNBe.jpg	2026	0	R	United States of America	Zach Cregger	94	7.5	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
11	Inception	Kẻ cắp giấc mơ...	https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg	2010	2	PG-13	United Kingdom	Christopher Nolan	148	8.4	\N	f	https://www.youtube.com/watch?v=YoHD9XEInc0
13	Wildwood	Hành trình tuyệt vọng của một cô bé nhằm cứu em trai sơ sinh mở ra một cuộc phiêu lưu kỳ ảo đầy hiểm nguy trong khu rừng cấm, nơi có những sinh vật huyền bí, đồng minh đáng mến và kẻ thù đáng gờm, với số phận của cả một vương quốc bí ẩn đang bị đe dọa.	https://image.tmdb.org/t/p/w500/snFM00mpNAfUzUtkdEW0uDEvXA0.jpg	2026	0	PG-13	United States of America	Travis Knight	132	8.5	\N	f	https://www.youtube.com/watch?v=P9-FCC6I7u0
16	Người Nhện: Khởi Đầu Mới	Không còn Tony Stark, MJ hay Ned kề cận, Peter buộc phải đơn thân độc mã đối diện với phe đối đầu bí ẩn. Tuy nhiên, khi áp lực ngày càng gia tăng, nó kích hoạt một sự biến đổi thể chất bất ngờ, đe dọa chính sự tồn tại của anh. Đồng thời, một chuỗi tội phạm bí ẩn mới xuất hiện, kéo theo một trong những mối đe dọa mạnh mẽ nhất mà Spider-Man từng đối mặt.	https://image.tmdb.org/t/p/w500/wqGZVSCUSXE92WH2zyol2REaqT4.jpg	2026	0	PG-13	United States of America	Destin Daniel Cretton	150	8.5	\N	f	https://www.youtube.com/watch?v=JfVOs4VSpmA
18	Drive – The Pretenders	Đang cập nhật...	https://image.tmdb.org/t/p/w500/o1amTBOej7F2wdrTSKzGE6eG2CT.jpg	2026	0	R	Germany	Sergej Moya	103	7.7	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
20	El despertar	Đang cập nhật...	https://image.tmdb.org/t/p/w500/w3YJx1PPPC6aiVKusxfc9QA0uYS.jpg	2026	0	NR	Colombia	Jaime Osorio Márquez	96	6.4	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
21	Verity: Bí Mật Bị Chôn Vùi	Lowen Ashleigh được Jeremy Crawford thuê để viết tiếp các tiểu thuyết dang dở cho vợ anh là Verity, một nữ nhà văn nổi tiếng không còn khả năng hoàn thành công việc sau tai nạn. Trong thời gian sống tại nhà Crawford để làm việc, Lowen dần phát hiện những bí mật rùng rợn xoay quanh Verity.	https://image.tmdb.org/t/p/w500/54MwktkK2i2GJM8fYU9jNXGaHk.jpg	2026	0	R	United States of America	Michael Showalter	117	7	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
22	Cú Rơi Tử Thần 2: Điểm Chết	Sau cái chết của chị gái Hunter, Jax tìm thấy chút an ủi nơi Luce, người bạn gan dạ từng thân thiết với Hunter. Để đối diện nỗi mất mát, họ cùng thử thách cung đường ván treo khét tiếng trên núi Kwan ở Thái Lan, nhưng một vụ sạt lở bất ngờ khiến Jax mắc kẹt ở độ cao 3,000 feet, nơi chỉ một bước sai cũng có thể là dấu chấm hết.	https://image.tmdb.org/t/p/w500/fgSm5ylwiXbIHn8UbUXDjk9RRu4.jpg	2026	0	PG-13	United Kingdom	Michael Spierig	98	7.3	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
23	The Odyssey	Câu chuyện theo chân Odysseus trong hành trình kéo dài 10 năm trở về nhà sau cuộc chiến thành Troy, nơi ông phải đối mặt với các vị thần, quái vật và vô vàn thử thách, đồng thời nỗ lực đoàn tụ với vợ và giành lại vương quốc của mình.	https://image.tmdb.org/t/p/w500/7876PK6gosE13Uq1B6nRxf7AJLT.jpg	2026	0	R	United Kingdom	Christopher Nolan	173	8	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
24	Buddy: Sát Nhân Kỳ Lân	Đang cập nhật...	https://image.tmdb.org/t/p/w500/1BdZbNvl1SfrrX8J9X5tQzN6Ivu.jpg	2026	0	R	United States of America	Casper Kelly	96	6.9	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
25	Câu chuyện về Derry	Lấy bối cảnh hàng trăm năm trước khi thực thể ma quái Pennywise xuất hiện tại thị trấn Derry, ba người trẻ tuổi mạo hiểm bước vào khu rừng Western Wood và đối đầu với một linh hồn cổ xưa đầy kinh hoàng.	https://image.tmdb.org/t/p/w500/4PtzGcegF5Po1NmDAW9IklyvAUh.jpg	2026	0	R	United States of America	Tazbah Chavez	30	6.9	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
26	Colisión	Đang cập nhật...	https://image.tmdb.org/t/p/w500/sMPIiaOoyTr5o6s602KIVMJX3P2.jpg	2026	0	R	Spain	Daniel Sánchez Arévalo	122	6.4	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
27	Pinocchio: Unstrung	Đang cập nhật...	https://image.tmdb.org/t/p/w500/hJNdizFlxOW89edX3Rzr6OliSFI.jpg	2026	0	R	United Kingdom	Rhys Frake-Waterfield	82	6.4	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
19	Coco: Hội Ngộ Diệu Kỳ	Coco sẽ kể về hành trình của Miguel, một cậu bé say mê những giai điệu nhưng lại sinh trưởng trong một gia đình cấm đoán sự xuất hiện của âm nhạc. Miguel luôn nung nấu giấc mơ trở thành một nhạc sĩ nổi tiếng giống như thần tượng Ernesto de la Cruz. Tuy nhiên, truyền thống ngang trái của gia đình đã khiến cậu không thể chứng minh tài năng của mình.  Rũ bỏ thực tế phũ phàng, Miguel tìm thấy chính mình ở Vùng Đất Linh Hồn (Land of the Dead) tuyệt đẹp và đầy sắc màu sau một chuỗi sự kiện huyền bí. Trong hành trình khám phá vùng đất mới, Miguel gặp gỡ “chuyên gia xảo quyệt” Hector. Cả hai cùng tạo nên chuyến phiêu lưu kỳ diệu để lật mở những bí mật chưa được tiết lộ về lịch sử của gia đình Miguel.	https://image.tmdb.org/t/p/w500/tKd5zI6gLBwrqqyicHyRD3IyosW.jpg	2017	0	PG	United States of America	Lee Unkrich	105	8.2	\N	f	https://www.youtube.com/watch?v=xLnmnGNnQIo
28	Cầy mangut	Một anh hùng chiến tranh bị buộc tội sai và không còn gì để mất đã dẫn cảnh sát vào một cuộc rượt đuổi bằng ô tô xuyên quốc gia trên truyền hình hoành tráng, được các thành viên trong tiểu đoàn Quân đội Lực lượng Đặc biệt cũ của anh ta giúp đỡ và được theo dõi chặt chẽ bởi một cộng đồng mê mẩn tìm kiếm nơi nghỉ ngơi an toàn cho anh ta.	https://image.tmdb.org/t/p/w500/eSS5mvSG84UUuvtbHel5Yu3Wik4.jpg	2026	0	R	Australia	Mark Vanselow	99	5.6	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
29	Chòm Sao Bất Diệt	Sau một đại dịch chết chóc, những người sống sót vẫn cố níu kéo những giá trị xưa cũ của nhân loại. Nhưng thế giới nay đã không còn như trước...	https://image.tmdb.org/t/p/w500/3HUEoP7BlFJ97YCtoN05FaYpYgs.jpg	2026	0	R	United States of America	Ridley Scott	119	7.2	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
30	Quỷ Quyệt: Ranh Giới Vô Định	Ba kẻ rình rập xâm nhập một khu dân cư yên tĩnh và kéo một gia đình mới chuyển đến sang cõi linh hồn. Tại đó, họ phát hiện ra một sự thật kinh hoàng: cõi âm đang dần xâm lấn thế giới thực.	https://image.tmdb.org/t/p/w500/u1ZyMm7HcYO1CJwtk28dStDH9Bp.jpg	2026	0	PG-13	United States of America	Jacob Chase	106	7.7	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
31	Clayface	Bộ phim theo chân hành trình sa ngã kinh hoàng của một diễn viên triển vọng ở Hollywood khi anh dần biến thành một quái vật bị thôi thúc bởi lòng thù hận, qua đó phơi bày sự đánh mất bản ngã và nhân tính, những tàn phá của tình yêu độc hại và mặt tối của tham vọng khoa học.	https://image.tmdb.org/t/p/w500/vyQJ8ER4DYKVrCeraQ1VGQf7Olt.jpg	2026	0	R	United States of America	James Watkins	109	7.4	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
61	Đêm Kinh Hoàng Trước Giáng Sinh	Mỗi một ngày lễ có một thế giới riêng của nó. Ngày Halloween có thế giới của Halloween, nơi mà những con ma không sợ ánh mặt trời vì đó là mặt trời Halloween. Chúng ta yêu thích lễ hội Halloween vì mỗi năm chỉ diễn ra một lần nhưng Jack Skellington - ông hoàng của lễ hội Halloween đã chán cái cảnh một năm chỉ được làm việc một lần để rồi lại ngồi chờ đến lễ hội Halloween năm sau. Hơn thế nữa, thế giới Halloween đã trở nên nhàm chán với cư dân nơi đó. Một hôm sau khi đi lạc vào Christmas Town, Jack lập tức bị cuốn hút bởi thế giới lộng lẫy của Christmas. Cậu trở về Halloween Town và thuyết phục mọi người rằng Halloween Town từ nay sẽ đảm nhận cả lễ Giáng sinh nữa. Và thế là họ tấp nập chuẩn bị những món quà Giáng sinh theo phong cách...Halloween, với Jack trong vai trò Ông già Noel. Liệu ngày lễ Giáng Sinh có thể ăn mừng theo phong cách Halloween được hay không hay nó sẽ trở thành "Cơn ác mộng trước Giáng Sinh"	https://image.tmdb.org/t/p/w500/aVQMxLZUv5AOJYMr2jL4zX2tO9B.jpg	1993	0	PG	United States of America	Henry Selick	76	7.9	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
153	Thám Tử Lừng Danh Conan: Tàu Ngầm Sắt Màu Đen	Thám Tử Lừng Danh Conan 26: Tàu Ngầm Sắt Màu Đen – Địa điểm lần này được đặt ở vùng biển gần đảo Hachijo-jima, Tokyo. Các kỹ sư từ khắp nơi trên thế giới đã tập hợp để vận hành toàn diện "Phao Thái Bình Dương", một cơ sở ngoài khơi để kết nối các camera an ninh thuộc sở hữu của lực lượng cảnh sát trên toàn thế giới. Một thử nghiệm về một "công nghệ mới" nhất định dựa trên hệ thống nhận dạng khuôn mặt đang được tiến hành ở đó. Trong khi đó, Conan và Đội thám tử nhí đến thăm Hachijo-jima theo lời mời của Sonoko và nhận được một cuộc điện thoại từ Subaru Okiya thông báo rằng một nhân viên Europol đã bị sát hại ở Đức bởi Jin của Tổ chức Áo đen. Conan lo lắng, lẻn vào cơ sở và phát hiện ra rằng một nữ kỹ sư đã bị Tổ chức Áo đen bắt cóc...! Hơn nữa, một ổ USB chứa một số thông tin nhất định mà cô ấy sở hữu lại lọt vào tay tổ chức... Một bóng đen cũng len lỏi vào Ai Haibara..	https://www.themoviedb.org/t/p/w1280/x0Dhf9Ar9mlXDJZLjpBKM7joiXM.jpg	2023	10	P	Việt Nam	Yuzuru Tachikawa	110	7.1	\N	f	https://www.youtube.com/watch?v=a9YyrgWpcMA
155	Jujutsu Kaisen 0	Chú Thuật Hồi Chiến 0 kể về nam sinh Yuta Okkotsu luôn bị linh hồn oán hận đặc cấp của người bạn thuở nhỏ Rika đeo bám và bảo vệ một cách hung bạo sau khi cô qua đời. Được thầy Satoru Gojo đưa vào Trường Cao đẳng Chú thuật Tokyo rèn luyện cùng Maki, Toge và Panda, Yuta dần kiểm soát sức mạnh để ngăn chặn âm mưu cướp đoạt Rika và thanh trừng nhân loại của kẻ phản diện Suguru Geto. Sau trận chiến sinh tử đánh bại Geto, Yuta nhận ra chính sự luyến tiếc của bản thân mới là nguồn gốc tạo nên lời nguyền, từ đó cậu dùng tình cảm chân thành để hóa giải lời nguyền và giúp Rika siêu thoát thanh thản.	https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfiWA5cIxGWhUB8v7_WwnYYmSQM-ekO01X71pLHKr9fg&s=10	2021	6	PG-13	Nhật Bản	Sunghoo Park	105	7.8	\N	f	https://www.youtube.com/watch?v=UPRqnFnnrr8
52	La bola negra	Đang cập nhật...	https://image.tmdb.org/t/p/w500/t1azKLExwUxKj6v6m2L535evuRa.jpg	2026	0	R	Spain	Javier Ambrossi	159	8.1	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
53	Crawlers	Đang cập nhật...	https://image.tmdb.org/t/p/w500/lNXeEpg4yLSRwXwOeR5lbPgwbqL.jpg	2026	0	R	United States of America	Ángel Gómez Hernández	80	6.1	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
54	Contra el huracán	Đang cập nhật...	https://image.tmdb.org/t/p/w500/lFaMt4I8LiQAGW9Rb5gfGFXbvOY.jpg	2026	0	R	Mexico	Jorge Michel Grau	97	7.5	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
55	Phi Vụ Sửa Sai	Sau một nhiệm vụ giải cứu thất bại ở Afghanistan, một nhóm cựu đặc vụ CIA mang trong mình cảm giác tội lỗi và thất bại. Khi người chỉ huy Larry tiết lộ bí mật về 25 triệu USD được cất giấu tại Tehran, Tucker tập hợp cả nhóm trở lại Iran, vừa nhằm kiếm một khoản tiền khổng lồ, vừa tìm cách chuộc lại những sai lầm trong quá khứ. Nhưng nhiệm vụ nhanh chóng biến thành một cuộc giải cứu nguy hiểm với những âm mưu, phản bội và bí mật tình báo bị che giấu suốt nhiều năm.	https://image.tmdb.org/t/p/w500/jlP8XDjZN89GrpM3je5Uf8Grqx8.jpg	2026	0	R	United States of America	Guy Moshe	142	5.9	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
56	Avengers: Ngày Tận Thế	Avengers: Doomsday theo chân những người hùng được yêu mến đến từ ba vũ trụ khác nhau, khi họ bị cuốn vào một hành trình va chạm sinh tử và phải đối mặt với một mối đe dọa mang tính sống còn chưa từng có trong lịch sử.	https://image.tmdb.org/t/p/w500/2NRUUSow5XBcmFXJta7W5JrfWk7.jpg	2026	0	P	United States of America	Joe Russo	165	\N	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
57	Thời Điểm Vàng	Đang cập nhật...	https://image.tmdb.org/t/p/w500/lmrulvLbmaejTix1YaMxo1oGhH1.jpg	2026	0	T16	United States of America	Lance Oppenheim	110	6.8	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
58	Coyote vs. Acme	Sau quá nhiều lần thất bại vì những món hàng lỗi của công ty Acme trong cuộc săn đuổi không ngừng nghỉ chú chim Roadrunner, Wile E. Coyote quyết định thuê một luật sư… từ biển quảng cáo, để kiện tập đoàn Acme ra tòa.	https://image.tmdb.org/t/p/w500/kYDCl2y0VPvhT5eYWbMRInPoB03.jpg	2026	0	PG	United States of America	Dave Green	103	8.2	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
59	Ám Ảnh	Sau khi bẻ gãy "Liễu Ước Nguyện" thần bí để có được người mình thầm yêu, gã si tình rốt cuộc cũng cầu được ước thấy, để rồi kinh hãi nhận ra cái giá tăm tối phía sau lời ước đó.	https://image.tmdb.org/t/p/w500/15qLAM3QM8DoPL9Fps4JOTdqWqt.jpg	2026	0	R	United States of America	Curry Barker	109	8.2	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
60	Matchbox Phim Điện Ảnh - Matchbox the Movie	Cuộc hội ngộ của một nhóm bạn thuở nhỏ bỗng rẽ vào một bước ngoặt bất ngờ khi cả bọn rơi vào một âm mưu quốc tế nguy hiểm và phải đứng lên cứu thế giới.	https://image.tmdb.org/t/p/w500/l6Pp3m0L3kOaSyjkjUgl93C0IJg.jpg	2026	0	PG-13	United States of America	Sam Hargrave	127	7.6	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
62	Ali G: Who Iz I?	Đang cập nhật...	https://image.tmdb.org/t/p/w500/uTyVxPeWX8Ai30IQoyDDQONNcq.jpg	2026	0	R	United Kingdom	Sacha Baron Cohen	89	5.7	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
152	The Last	Hai năm sau khi các sự kiện của cuộc Chiến tranh Thế giới Thứ tư Shinobi, mặt trăng bắt đầu đi xuống về phía Trái đất. Với trăng bây giờ là một ngôi sao băng đó sẽ phá hủy tất cả mọi thứ về tác động, Naruto phải đối phó với mối đe dọa này. Trong khi đó, Toneri Ōtsutsuki, một hậu duệ của Hamura Ōtsutsuki xác định thực hiện về di sản tổ tiên mình, xuất hiện và bắt cóc Hanabi Hyuga sau khi thất bại trong việc bắt lấy Hinata. Naruto, Hinata, Sakura, Sai, và Shikamaru được triển khai để đi giải cứu Hanabi.	https://www.themoviedb.org/t/p/w1280/bAQ8O5Uw6FedtlCbJTutenzPVKd.jpg	2014	24	PG-13	Nhật Bản	Tsuneo Kobayashi	114	7.5	\N	f	https://www.youtube.com/watch?v=tA3yE4_t6SY
64	Feed	Đang cập nhật...	https://image.tmdb.org/t/p/w500/8AI6GBlESvZ4RWhreSWHfqg03HA.jpg	2026	0	P	United Kingdom	Marco van Belle	82	6.2	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
65	ग़ज़ब रात	Đang cập nhật...	https://image.tmdb.org/t/p/w500/e4N7M52cBbyi24xLga8yI6yt1u1.jpg	2026	0	R	India	Ritesh Shah	124	5.7	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
66	ネバーアフターダーク	Đang cập nhật...	https://image.tmdb.org/t/p/w500/4rDgzOCBREeTaqZvTeFtEcnrju8.jpg	2026	0	P	Japan	Dave Boyle	104	7.1	\N	f	\N
74	Người Mẹ Khác	Một cô bé cùng gia đình và ngôi nhà của mình bị ám bởi một thực thể tà ác, kẻ quyết tâm chiếm lấy thân xác cô để trú ngụ vĩnh viễn. Nhưng trước hết, nó cần thuyết phục cô bé tự nguyện mở cửa — và cho phép nó bước vào.	https://image.tmdb.org/t/p/w500/nZYi7HeXJVfJmZ0kprb1cJBHN2g.jpg	2026	0	R	United States of America	Rob Savage	93	5.8	\N	f	\N
67	Bùa Yêu: Bí Mật Gia Tộc	Bùa Yêu: Bí Mật Gia Tộc đưa khán giả đến thế giới phép thuật đầy mê hoặc, nơi những bí ẩn dưới ánh trăng và sức mạnh ma thuật gia truyền vẫn luôn hiện hữu. Lần này, hai chị em nhà Owens phải cùng nhau đối mặt với một lời nguyền đen tối đang đe dọa chia cắt gia đình mãi mãi.	https://image.tmdb.org/t/p/w500/fNyixhNFs5iWZ3QXhdT8t8D6lsk.jpg	2026	0	PG-13	United States of America	Susanne Bier	130	7.2	\N	f	\N
76	Phim Street Fighter	Lấy bối cảnh năm 1993, Ryu và Ken, hai đấu sĩ từng xa cách bị kéo trở lại chiến đấu khi Chun-Li chiêu mộ họ tham gia giải Chiến Binh Thế Giới đầy khốc liệt. Nhưng đằng sau đó là một âm mưu chết chóc, buộc họ phải đối đầu với nhau và quá khứ của chính mình, nếu không tất cả sẽ CHẤM HẾT! Dưới sự chỉ đạo của đạo diễn Kitao Sakurai, Street Fighter mang những trận chiến game thùng lên màn ảnh rộng với các đòn thế quen thuộc cùng dàn nhân vật được yêu thích.	https://image.tmdb.org/t/p/w500/lnaGK9y2Dw1cwRz8e7X5plvYVdI.jpg	2026	0	PG-13	Japan	Kitao Sakurai	120	6.3	\N	f	\N
75	Runner	Đang cập nhật...	https://image.tmdb.org/t/p/w500/vJk2TW1QZAmBiD7oj9ZF9EPTYY1.jpg	2026	0	PG-13	United States of America	Scott Waugh	98	8.3	\N	f	\N
81	Hành Trình Của Moana	Nghe theo tiếng gọi của Đại Dương, Moana dũng cảm rời đảo Motunui, lần đầu vượt qua rạn san hô để khám phá thế giới rộng lớn. Cùng á thần Maui, cô bắt đầu hành trình phiêu lưu đầy kỳ diệu với sứ mệnh mang lại sự thịnh vượng cho quê hương.	https://image.tmdb.org/t/p/w500/lwqKqiBsGVBtQBZF9ZTunthBCyI.jpg	2026	0	PG	United States of America	Thomas Kail	115	7.4	\N	f	\N
79	You Can See Everything	Từng được tung hô với tham vọng thay đổi thế giới công nghệ, nữ founder này lại trở thành tâm điểm của một vụ lừa đảo đình đám khiến cả thế giới chấn động. Đằng sau lời hứa táo bạo và hình ảnh hào nhoáng ấy che giấu sự thật gì?	https://image.tmdb.org/t/p/w500/8xQlSsMpikHi0WINkqNOgx8kuaZ.jpg	2026	0	R	United States of America	Nathan Fielder	174	8.9	\N	f	\N
77	Bản năng thú	Khi con trai họ bị bắt cóc, một ứng viên thị trưởng Los Angeles và vợ cuống cuồng xoay xở tiền chuộc, đồng thời phải đưa ra những lựa chọn có thể phá tan thế giới của họ.	https://image.tmdb.org/t/p/w500/iISM36voS1E8gX9BM0DVK0kgi3E.jpg	2026	0	R	United States of America	Ben Affleck	109	6.9	\N	f	\N
71	Masterplan	Đang cập nhật...	https://image.tmdb.org/t/p/w500/5xmXVd7nCK3tAo34XkO58SxUCip.jpg	2026	0	R	France	Thomas Vincent	110	6.8	\N	f	\N
82	Cô Bé Coraline	Khi Coraline chuyển đến một ngôi nhà cũ, cô cảm thấy buồn chán và bị cha mẹ bỏ rơi. Cô tìm thấy một cánh cửa ẩn với một lối đi bằng gạch. Trong đêm, cô băng qua hành lang và tìm thấy một thế giới song song, nơi mọi người đều có nút thay vì mắt, với cha mẹ chăm sóc và tất cả ước mơ của cô đều trở thành sự thật. Khi Người Mẹ khác mời Coraline ở lại thế giới của mình mãi mãi, cô gái từ chối và thấy rằng thực tế thay thế nơi cô bị mắc kẹt chỉ là một thủ thuật để thu hút cô.	https://image.tmdb.org/t/p/w500/p8YSnUyQGZQkW1NSgVvn7ubWWCn.jpg	2009	0	PG	United States of America	Henry Selick	100	8	\N	f	\N
73	Resident Dead	Đang cập nhật...	https://image.tmdb.org/t/p/w500/qKhMVWwFikSUzOpkhOl35GBLkGH.jpg	2026	0	P	United States of America	Ryan Ebert	89	5.5	\N	f	\N
72	Sense and Sensibility	Đang cập nhật...	https://image.tmdb.org/t/p/w500/czsyPHosFNbh4PPqXfqWu1aBXnA.jpg	2026	0	PG	United Kingdom	Georgia Oakley	132	7.3	\N	f	\N
80	Vòng Tội Lỗi	Một người con gái bóc tách những góc khuất đen tối của người cha quá cố, sau khi thi thể của ông – người đã mất tích bí ẩn suốt 36 năm – đột ngột được tìm thấy tại một hiện trường vụ án mạng kinh hoàng.	https://image.tmdb.org/t/p/w500/n5gSNf55KWfDc9hqP4H1KCCSutE.jpg	2026	0	P	VN	Trần Cảnh Đôn	82	\N	\N	f	\N
69	Tàu Buôn Người	Sau khi chứng kiến ​​vụ sát hại người chủ tỷ phú của mình và bị gán tội oan, Cole Reed lên một con tàu chở hàng để đơn độc thực hiện hành trình báo thù, nhưng rồi lại phát hiện ra một âm mưu mang tầm quốc tế.	https://image.tmdb.org/t/p/w500/nDcgl5K2MCZk3xK3bh383CmIZsS.jpg	2026	0	R	United Kingdom	Jean-François Richet	95	7.6	\N	f	\N
70	Câu Chuyện Đồ Chơi 5	Khi Bonnie được tặng chiếc máy tính bảng Lilypad và dần mê mẩn món đồ chơi mới, Buzz, Woody, Jessie cùng cả nhóm bỗng đứng trước nguy cơ bị lãng quên. Để giành lại giờ chơi, họ phải đối đầu với “đối thủ” hiện đại nhất từ trước đến nay: một màn hình nhỏ nhưng có sức hút quá lớn.	https://image.tmdb.org/t/p/w500/8ZE3s8PN5yRpTidymRWpI0jvs7j.jpg	2026	0	PG	United States of America	Andrew Stanton	102	8.3	\N	f	\N
91	La leyenda del Charro Negro	Đang cập nhật...	https://image.tmdb.org/t/p/w500/fDLJ5vIeRL68cIHlob11w2pBzH0.jpg	2018	0	P	Mexico	Alberto Rodríguez	85	8.3	\N	f	\N
85	Tadeo Jones y La Lámpara Maravillosa	Đang cập nhật...	https://image.tmdb.org/t/p/w500/71G1b8bqa7gzP9yU7q2fgNf2t0D.jpg	2026	0	P	Spain	Enrique Gato	94	8.2	\N	f	\N
86	Lằn Ranh Tử Chiến	Một người mẹ sống trong khu nhà xe phải liều mình bảo vệ gia đình khi một mối hiểm họa thoát ra từ căn cứ quân sự bí mật. Khi lực lượng lính đánh thuê kéo đến để phong tỏa mọi thứ, cuộc chiến sinh tồn của cô nhanh chóng biến thành cuộc đối đầu không lối thoát.	https://image.tmdb.org/t/p/w500/eAs7G3yFaULpfwfVdGvPo5HmFJS.jpg	2026	0	R	United States of America	Adam Wingard	92	5.6	\N	f	\N
89	Avengers: Hồi Kết	Sau sự kiện hủy diệt tàn khốc, vũ trụ chìm trong cảnh hoang tàn. Với sự trợ giúp của những đồng minh còn sống sót, biệt đội siêu anh hùng Avengers tập hợp một lần nữa để đảo ngược hành động của Thanos và khôi phục lại trật tự của vũ trụ.	https://image.tmdb.org/t/p/w500/8go3YE9sBMQaCXEx23j6BAfeuxd.jpg	2019	0	PG-13	United States of America	Anthony Russo	180	8.2	\N	f	\N
99	Digger	Tom Cruise vào vai Digger Rockwell - Người đàn ông quyền lực nhất thế giới. Khi một thảm họa do chính mình gây ra đang đẩy nhân loại đến bờ vực diệt vong, Digger buộc phải chạy đua với thời gian để chứng minh mình là vị cứu tinh của nhân loại.	https://image.tmdb.org/t/p/w500/ivaJBdvZiq7An27tKA5Ys2FSHsS.jpg	2026	0	R	United States of America	Alejandro G. Iñárritu	129	7.5	\N	f	\N
98	Hành Tinh Cát: Phần Hai	Hãy theo chân hành trình của Paul Atreides khi anh ấy cùng với Chani và những người Fremen trên con đường trả thù những kẻ đã âm mưu phá hủy gia đình của anh. Đối diện với sự lựa chọn giữa tình yêu của đời mình và số phận của vũ trụ rộng lớn, Paul phải cố ngăn chặn một tương lai kinh khủng chỉ có anh mới nhìn thấy được.	https://image.tmdb.org/t/p/w500/8QdnKQyZDlN6rBSrfU1V5PctfUu.jpg	2024	0	PG-13	United States of America	Denis Villeneuve	167	8.1	\N	f	\N
94	Bầy Xác Sống	Giáo sư Se Jeong tham dự một hội nghị công nghệ sinh học, nhưng lại chứng kiến ​​nó biến thành thảm họa khi một loại virus đột biến nhanh chóng được giải phóng. Khi dịch bệnh lan rộng và những người nhiễm bệnh bắt đầu biến đổi, chính quyền đã phong tỏa toàn bộ cơ sở.	https://image.tmdb.org/t/p/w500/lzI70txBtLH5kCUixYMJQffKkL9.jpg	2026	0	R	South Korea	연상호	123	8.2	\N	f	\N
97	Quái Vật Biển	Bối cảnh đặt vào thời Chiến tranh Lạnh, một tàu ngầm tên lửa Nga biến mất bí ẩn trên Biển Greenland. Đại úy Viktor Voronin (Alexander Petrov) — người em của chỉ huy tàu mất tích — dẫn đầu chiến dịch cứu hộ. Trong khi đó, một căn cứ địa chất ở Bắc Cực vô tình đánh thức con Kraken—một quái vật biển sâu khổng lồ với khả năng ngụy trang siêu việt và trí thông minh đáng sợ. Khi nhóm cứu hộ tiếp cận khu vực tàu ngầm mất tích, họ cũng phải đối mặt với sinh vật huyền thoại đang nổi lên từ đáy đại dương	https://image.tmdb.org/t/p/w500/uUCVGVWnBgIf6NV3AqHpJcCBC8T.jpg	2026	0	NR	Norway	Pål Øie	94	6.1	\N	f	\N
95	Godzilla Trừ Không	Đang cập nhật...	https://image.tmdb.org/t/p/w500/okxuQ9YDNiW6cAVOvDaco2J9y6A.jpg	2026	0	R	Japan	Takashi Yamazaki	135	8	\N	f	\N
84	Beware Boiúna	Đang cập nhật...	https://image.tmdb.org/t/p/w500/uW5YMPxJUzT9bkafrCKHXjPTCoQ.jpg	2026	0	R	United States of America	Mike P. Nelson	104	6.2	\N	f	\N
83	Thời Khắc Công Bố	Nếu một ngày bạn nhận ra rằng chúng ta chưa bao giờ đơn độc, nếu có ai đó đứng trước mặt bạn và chứng minh điều đó là sự thật, liệu việc đó khiến bạn sợ hãi? Mùa Hè 2026, sự thật nằm trong tay của bảy tỷ con người. Chúng ta đang tiến rất gần đến… Thời Khắc Công Bố.	https://image.tmdb.org/t/p/w500/nI4uPl4E3No8674XnyY8zJpceBS.jpg	2026	0	PG-13	United States of America	Steven Spielberg	146	7.4	\N	f	\N
93	The Florist	Đang cập nhật...	https://image.tmdb.org/t/p/w500/4tnRvIiWMzVA2Tw9c7INLo4sfo0.jpg	2026	0	P	Italy	Babak Najafi	99	5.8	\N	f	\N
88	Mickey's Slayhouse	Đang cập nhật...	https://image.tmdb.org/t/p/w500/l8cGo9f7XLACY5dtSDg89hnq6gp.jpg	2025	0	P	United States of America	Kjell Dokkvarr	88	7.2	\N	f	\N
92	Backrooms: Thực Thể Quỷ Quyệt	Backrooms theo chân Clark, một chủ cửa hàng nội thất, vô tình phát hiện cánh cửa bí ẩn dưới tầng hầm. Bước qua đó, anh bị cuốn vào một chiều không gian vô tận với những căn phòng màu vàng méo mó, liên tục lặp lại. Khi Clark ngày càng lún sâu và ám ảnh, nhà trị liệu tâm lý của anh là Mary quyết định bước vào không gian đó để tìm và giải cứu anh.	https://image.tmdb.org/t/p/w500/7uabN7xF4209cDUdBuMvkVcpkN2.jpg	2026	0	R	United States of America	Kane Parsons	111	7	\N	f	\N
103	Твоё сердце будет разбито	Đang cập nhật...	https://image.tmdb.org/t/p/w500/iGpMm603GUKH2SiXB2S5m4sZ17t.jpg	2026	0	P	Russia	Михаил Вайнберг	134	7.8	\N	f	\N
102	Avengers: Cuộc Chiến Vô Cực	Sau chuyến hành trình độc nhất vô nhị không ngừng mở rộng và phát triển vụ trũ điện ảnh Marvel, bộ phim Avengers: Cuộc Chiến Vô Cực sẽ mang đến màn ảnh trận chiến cuối cùng khốc liệt nhất mọi thời đại. Biệt đội Avengers và các đồng minh siêu anh hùng của họ phải chấp nhận hy sinh tất cả để có thể chống lại kẻ thù hùng mạnh Thanos trước tham vọng hủy diệt toàn bộ vũ trụ của hắn.	https://image.tmdb.org/t/p/w500/8gHc1cthgTOkmMiOREodCVZgJ7P.jpg	2018	0	PG-13	United States of America	Joe Russo	149	8.2	\N	f	\N
101	Minions & Quái Vật	Đây là câu chuyện có thật, đầy náo nhiệt, lố bịch và vô cùng điên rồ về cách các Minion chinh phục Hollywood, trở thành ngôi sao điện ảnh, rồi đánh mất tất cả, vô tình giải phóng những quái vật ra thế giới và cuối cùng buộc phải sát cánh bên nhau để cứu lấy Trái Đất khỏi chính mớ hỗn loạn mà họ đã gây ra.	https://image.tmdb.org/t/p/w500/z8OWDTR7pQuZi7jkEuR7yMXRrQt.jpg	2026	0	PG	United States of America	Pierre Coffin	90	7.5	\N	f	\N
107	Cá Voi Nuốt Chửng	Một thợ lặn biển đang tìm kiếm hài cốt của người cha quá cố thì bị một con cá nhà táng dài 80 foot, nặng 60 tấn nuốt chửng, và chỉ còn 1 giờ để thoát ra trước khi cạn oxy. Sau khi gần như buông xuôi mạng sống, chàng trai trẻ bất ngờ tìm lại được lý do để tiếp tục sống ở nơi nguy hiểm và không tưởng nhất.	https://image.tmdb.org/t/p/w500/t644ur9Yj3ypD2r4y82c5GssPj3.jpg	2026	0	PG-13	United States of America	Brian Duffield	106	6.6	\N	f	\N
104	Deadpool và Wolverine	Wade Wilson, chán nản, đang cố gắng sống cuộc đời bình thường sau những ngày làm lính đánh thuê không mấy lương thiện, Deadpool. Nhưng khi quê hương của anh đứng trước nguy cơ diệt vong, Wade buộc phải khoác lại bộ đồ một lần nữa, cùng với một Wolverine còn miễn cưỡng hơn.	https://image.tmdb.org/t/p/w500/lfY2CfmxyN9OvxmFuap6aejViJn.jpg	2024	0	R	United States of America	Shawn Levy	128	7.6	\N	f	\N
113	Rosebush Pruning	Đang cập nhật...	https://image.tmdb.org/t/p/w500/rsHEVjzxU8cxz1sm3vboj99daNv.jpg	2026	0	NR	Germany	Karim Aïnouz	95	5.7	\N	f	\N
100	Ngày Tàn Của Phố Oak	Sau khi một thảm họa thiên nhiên xé toạc Phố Oak khỏi khu ngoại ô và đưa con phố đến một nơi xa lạ, gia đình Platt nhanh chóng nhận ra rằng chỉ bằng cách luôn đứng bên nhau, họ mới có thể vượt qua vận mệnh nghiệt ngã này.	https://image.tmdb.org/t/p/w500/fprITg7E3v7Hj9wGKmCXCBVLSHq.jpg	2026	0	PG-13	United States of America	David Robert Mitchell	100	7.1	\N	f	\N
106	La silla	Đang cập nhật...	https://image.tmdb.org/t/p/w500/9aAABL8r22S1bOSeknfjrODuKME.jpg	2026	0	P	Spain	Angel de la Cruz	75	7.2	\N	f	\N
109	Resident Evil: Quỷ Dữ Trỗi Dậy	Resident Evil là một trong những tựa game sinh tồn xác sống ăn khách nhất mọi thời đại. Sau 25 năm và 8 phần game gốc cùng hàng loạt ngoại truyện, tác phẩm ngày càng có đông đảo người hâm mộ. Loạt phim Resident Evil do Paul W.S. Anderson đạo diễn là một thành công về mặt thương mại nhưng bị nhiều fan chỉ trích vì rời quá xa nguyên tác. Do đó mà Sony quyết định tái khởi động thương hiệu với Resident Evil: Welcome to Raccoon City (Resident Evil: Quỷ dữ trỗi dậy) có nội dung lấy từ hai phần game đầu tiên.	https://image.tmdb.org/t/p/w500/czCXV0kV5J2vtiSyfcbL4Rv4d31.jpg	2021	0	R	Germany	Johannes Roberts	107	5.9	\N	f	\N
114	Hành Tinh Cát	Là chuyến hành trình sử thi đầy cảm xúc của Paul Atreides – một chàng thanh niên trẻ tài ba xuất chúng được sinh ra với một sứ mệnh vĩ đại vượt ngoài tầm hiểu biết của chính bản thân anh. Paul đã phải du hành tới hành tinh nguy hiểm nhất trong Vũ trụ để đảm bảo được tương lai cho gia đình cũng như những người dân của anh ấy. Khi các thế lực tàn độc bắt đầu lao vào cuộc xung đột nhằm tranh giành độc quyền nguồn tài nguyên có giá trị nhất hành tinh – thứ nhiên liệu quý giá có khả năng kích hoạt những tiềm năng lớn nhất của nhân loại – chỉ những người chiến thắng được nỗi sợ hãi của mình mới có thể sống sót.	https://image.tmdb.org/t/p/w500/kZpP3t5wxOlHscZiDP3LuhuvkiI.jpg	2021	0	P	JP	麦野アイス	48	9.5	\N	f	\N
110	Your Mother Your Mother Your Mother	Đang cập nhật...	https://image.tmdb.org/t/p/w500/4KaPZSKnInnArErTTgy9Oy14leR.jpg	2026	0	R	United States of America	Bassam Tariq	112	6.7	\N	f	\N
112	Avatar: Lửa và Tro Tàn	Sau cuộc chiến tàn khốc với RDA và nỗi mất mát to lớn khi đứa con trai cả hy sinh, Jake Sully và Neytiri phải đối mặt với một mối đe dọa mới trên Pandora: tộc Tro Tàn — một nhóm Na'vi hung bạo và khát khao quyền lực, do thủ lĩnh tàn nhẫn Varang dẫn dắt. Gia đình Jake buộc phải chiến đấu để sinh tồn và bảo vệ tương lai của Pandora, trong một cuộc xung đột đẩy họ đến giới hạn cuối cùng cả về thể xác lẫn tinh thần.	https://image.tmdb.org/t/p/w500/w6DBmG260sCHBQdGzkBIVn9gAQZ.jpg	2025	0	PG-13	United States of America	James Cameron	198	7.6	\N	f	\N
115	Parasomnia	Đang cập nhật...	https://image.tmdb.org/t/p/w500/hXbKeuO6yIvVpt385E2OLUikKWj.jpg	2025	0	R	United States of America	James Ross II	85	6.2	\N	f	\N
116	Oppenheimer	Với nhân vật trung tâm là J. Robert Oppenheimer, nhà vật lý lý thuyết người đứng đầu phòng thí nghiệm Los Alamos, thời kỳ Thế chiến II. Ông đóng vai trò quan trọng trong Dự án Manhattan, tiên phong trong nhiệm vụ phát triển vũ khí hạt nhân, và được coi là một trong những “cha đẻ của bom nguyên tử”.	https://image.tmdb.org/t/p/w500/ixLH2iM9at8BbuLr5wQWnCfwhJO.jpg	2023	0	R	United Kingdom	Christopher Nolan	181	8	\N	f	\N
118	Das Geschenk	Đang cập nhật...	https://image.tmdb.org/t/p/w500/xUMZvvkriIEMmfFvEr7uXhz19oV.jpg	2026	0	R	Germany	Vanessa Jopp	86	6.5	\N	f	\N
128	Bố Già	Một câu chuyện kéo dài từ năm 1945 đến năm 1955, một biên niên sử về gia đình tội phạm Corleone người Mỹ gốc Ý. Khi tộc trưởng gia đình tội phạm có tổ chức, Vito Corleone bị ám sát bởi băng nhóm đối thủ, con trai út của ông, Michael đã phải nhúng tay vào tội ác và chống lại đối thủ với việc phát động một chiến dịch trả thù đẫm máu.	https://image.tmdb.org/t/p/w500/84MHN3JvOV4ORHgELrQM6SBlhdB.jpg	1972	0	R	United States of America	Francis Ford Coppola	175	8.7	\N	f	\N
117	Kẻ Cắp Giấc Mơ	Cobb đánh cắp thông tin từ các mục tiêu của mình bằng cách đi vào giấc mơ của họ. Saito đề nghị xóa sạch tiền án của Cobb như một khoản thanh toán cho việc thực hiện hành vi đầu tiên đối với con trai của đối thủ cạnh tranh ốm yếu của mình.	https://image.tmdb.org/t/p/w500/eBtqGWtR5KUiNl6OXHLR3ri6nVm.jpg	2010	0	PG-13	United Kingdom	Christopher Nolan	148	8.4	\N	f	\N
119	Tình Yêu Đích Thực	Sau một cuộc gặp gỡ tình cờ thổi bùng lên mối tình nồng cháy, tương lai của Maya bỗng chốc bị đảo lộn, đưa cô vào một hành trình đầy bất ngờ để tìm lại tình yêu và bắt đầu một cuộc sống mới.	https://image.tmdb.org/t/p/w500/dL3Tcv4FU2K85bgnGRBgLjFSrLr.jpg	2026	0	R	United States of America	Rachel Morrison	109	6.7	\N	f	\N
121	Phim Kinh Dị	Hai mươi sáu năm sau khi thoát khỏi tên sát nhân Ghostface nguyên bản, nhóm Core Four - gồm Cindy, Brenda, Shorty và Ray lại rơi vào tình thế nguy hiểm. Lúc này, Cindy đã trở thành một người mẹ luôn sống trong lo âu và mang theo súng bên mình, cô buộc phải ra tay giải cứu thế hệ trẻ, đứng đầu là Sara và Tuesday. Khi tên sát nhân đeo mặt nạ tái xuất, cả những gương mặt cũ được yêu thích lẫn các nhân vật mới đều cùng nhau châm biếm những mô-típ phim kinh dị hiện đại, các bản tái khởi động, câu chuyện về nguồn gốc nhân vật và các phần phim ngoại truyện	https://image.tmdb.org/t/p/w500/4i90SNCZb3CFXVs5xlEjm5RuonP.jpg	2026	0	R	United States of America	Michael Tiddes	96	6.3	\N	f	\N
122	Người Nhện: Không Còn Nhà	Peter Parker đã bị lộ mặt và không còn có thể tách biệt cuộc sống bình thường của mình với những yêu cầu cao của việc trở thành một Siêu anh hùng. Khi anh ta yêu cầu sự giúp đỡ từ Doctor Strange, mọi thứ càng trở nên nguy hiểm hơn, buộc anh ta phải khám phá ra ý nghĩa thực sự của việc trở thành Người Nhện.	https://image.tmdb.org/t/p/w500/y4SQ2dJ1y2LBUnxTH7hCe8sr29c.jpg	2021	0	PG-13	United States of America	Jon Watts	148	7.9	\N	f	\N
123	After Impact	Đang cập nhật...	https://image.tmdb.org/t/p/w500/yzDuAQCY2n6zzOlBkn6JzhLhY3k.jpg	2026	0	NR	New Zealand	Michiel Rensen	95	5.7	\N	f	\N
124	Chúa Tể Của Những Chiếc Nhẫn: Hiệp Hội Nhẫn Thần	Chiếc nhẫn chúa mang sức mạnh bá chủ vô tình được số phận đưa vào tay chàng hobbit trẻ tuổi Frodo. Khi thày phù thủy Gandalf phát hiện ra chiếc nhẫn này đã từng thuộc về bạo chúa Sauron, Frodo phải nhận nhiệm vụ mang nhẫn tới khe núi Hủy diệt để tiêu hủy nó.  Không đơn độc trong hành trình gian khó, Frodo còn tiếp nhận những người đồng hành thuộc các tộc khác nhau: Legolas tộc Elf; Gimli tộc Dwarf; Aragon, Boromir và ba người bạn Hobbit trung thành...	https://image.tmdb.org/t/p/w500/2gayIj5yIrvk7BVXUCXHHIomXgR.jpg	2001	0	PG-13	New Zealand	Peter Jackson	179	8.5	\N	f	\N
126	Gã Bán Kem	Một thị trấn vào mùa hè yên bình đột nhiên trở nên hỗn loạn khi một ông bán kem phục vụ trẻ em những món ngọt nhưng lại đựng hậu quả kinh hoàng.	https://image.tmdb.org/t/p/w500/w2dr5aFRtRB1ojcHbCEPlfTXkbf.jpg	2026	0	NR	United States of America	Eli Roth	86	5.4	\N	f	\N
127	Thứ 6 Ngày 13	Cô gái trẻ Alice Hardy cùng nhóm bạn thân đến nghỉ dưỡng tại khu nhà bên bờ hồ Camp Crystal bình yên và thơ mộng. Tiếp đón họ là người phụ nữ trung niên Pamela Voorhees sống cô độc một mình tại đây từ khi cậu con trai duy nhất của bà - Jason bị đồn là chết đuối từ nhỏ. Chưa kịp hưởng những vui thú của kì nghỉ hè, hàng loạt những cái chết ghê rợn ập đến với nhóm Alice mà không rõ hành tung của hung thủ. Những căn nhà bên bờ hồ giờ đây thực sự là nỗi ác mộng với nhóm bạn trẻ.	https://image.tmdb.org/t/p/w500/dD01yZ7GOLZhQH7Mep5qlsQ0nkY.jpg	1980	0	R	United States of America	Marcus Nispel	97	5.8	\N	f	\N
15	Khải Huyền Z: Thế Giới Mới	Nối tiếp các sự kiện kinh hoàng từ phần trước, virus TSJ đã quét sạch nền văn minh nhân loại, biến phần lớn dân số thế giới thành những sinh vật hung hãn, khát máu. Giữa bối cảnh hoang tàn đó, quần đảo Canary may mắn trở thành tiền đồn an toàn cuối cùng, nuôi dưỡng hy vọng sống sót mong manh của toàn châu Âu. Tuy nhiên, nguồn tài nguyên tại đây đang dần cạn kiệt. Để cứu lấy cộng đồng, Roberto buộc phải dẫn đầu một đội đặc nhiệm tinh nhuệ thực hiện chuyến hành trình tự sát quay trở lại đất liền Tây Ban Nha, hướng thẳng vào tâm dịch Madrid. Nhiệm vụ của họ là tìm kiếm và mang về các nhu yếu phẩm cùng thiết bị y tế cốt lõi. Bước chân vào vùng đất chết, cả nhóm nhanh chóng bị bủa vây bởi hàng vạn xác sống tiến hóa và hung hãn hơn trước. Đáng sợ hơn cả lũ quái vật ngoài kia, những âm mưu đen tối ngầm định, sự nghi kỵ và lòng tham từ chính các thành viên trong đội bắt đầu lộ diện.	https://image.tmdb.org/t/p/w500/c5LakPnLfzydW4YFUKfPeiODiWu.jpg	2026	0	R	Spain	Carles Torrens	96	6.1	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
63	Cuộc Chiến Giữa Các Thế Giới	Will Radford — chuyên gia phân tích an ninh mạng hàng đầu của Bộ An ninh Nội địa — chuyên theo dõi các mối đe dọa đến an ninh quốc gia thông qua một chương trình giám sát diện rộng. Nhưng một cuộc tấn công bất ngờ từ một thực thể bí ẩn đã khiến anh bắt đầu nghi ngờ: phải chăng chính phủ đang che giấu điều gì đó… không chỉ với anh mà với toàn thế giới?	https://image.tmdb.org/t/p/w500/3e6GQvCA9hguxqfqA75BDvG7Vvp.jpg	2025	0	PG-13	United States of America	Rich Lee	91	4	\N	f	https://media.w3.org/2010/05/sintel/trailer.mp4
87	Trái Tim Quái Thú	Sau một vụ tai nạn máy bay kinh hoàng, sĩ quan Lực lượng Đặc nhiệm James Belmont (Brad Pitt) và chú chó chiến đấu Odin bị mắc kẹt giữa vùng hoang dã sâu thẳm của Alaska. Từ đó, họ buộc phải cùng nhau bước vào cuộc chiến sinh tồn khốc liệt trước thiên nhiên khắc nghiệt. Từ đạo diễn danh tiếng David Ayer, Trái Tim Quái Thú là một bộ phim phiêu lưu đầy căng thẳng, khai thác mối gắn kết không thể tách rời giữa một người đàn ông và người bạn thân thiết nhất của mình, khi cả hai phải đối mặt với trận chiến lớn nhất cuộc đời.	https://image.tmdb.org/t/p/w500/2nVdUaSsD4cV2GwwZpuXbiHIXM.jpg	2026	0	PG-13	United States of America	David Ayer	101	7.3	\N	f	\N
131	The Hotel New Hampshire	Đang cập nhật...	https://image.tmdb.org/t/p/w500/9XGGGniMtBqhox7JAV5JujlUqFz.jpg	1984	0	R	Canada	Tony Richardson	110	5.7	\N	f	\N
132	Ramayana: Khởi Nguồn Một Huyền Thoại	Dựa trên sử thi cổ đại lừng danh được hàng tỷ người biết đến, tác phẩm Ramayana: Khởi Nguồn Một Huyền Thoại của Namit Malhotra kể về câu chuyện của Rama, một vị hoàng tử gắn liền với sự hy sinh và Ravana, một vị vua bất tử bị thôi thúc bởi lòng báo thù; cùng lời tiên tri đã gắn kết số phận của họ lại với nhau.	https://image.tmdb.org/t/p/w500/dI0jgiSu7yy26tUGi7P1fxRpRIz.jpg	2026	0	PG-13	India	Nitesh Tiwari	197	7.5	\N	f	\N
108	Giáng sinh hoàn hảo của một chú chó	Khi một ca cấp cứu khiến gia đình Goss rạn nứt, chú chó Winstead quyết tâm làm mọi cách để giúp những người thân yêu của mình xích lại gần nhau trước đêm Giáng sinh.	https://image.tmdb.org/t/p/w500/zvsNAohDHRWcGvbPSD7r3WojpKb.jpg	2026	0	PG-13	United States of America	Cathryn Michon	102	7.9	\N	f	\N
133	Giờ Vàng	Đang cập nhật...	https://image.tmdb.org/t/p/w500/lmrulvLbmaejTix1YaMxo1oGhH1.jpg	2026	0	R	United States of America	Lance Oppenheim	110	6.8	\N	f	\N
130	Michael	Michael là bức chân dung điện ảnh khắc họa cuộc đời và di sản của một trong những nghệ sĩ có sức ảnh hưởng lớn nhất mà thế giới từng biết đến. Bộ phim kể về cuộc đời của Michael Jackson ngoài âm nhạc, theo dấu hành trình từ khi tài năng phi thường của ông được phát hiện trong vai trò giọng ca chính của nhóm Jackson Five, cho đến khi ông trở thành một nghệ sĩ có tầm nhìn xa, với khát vọng sáng tạo không ngừng để vươn tới danh hiệu “ngôi sao giải trí vĩ đại nhất thế giới”. Cho thấy cuộc sống phía sau hào quang sân khấu lẫn những màn trình diễn mang tính biểu tượng nhất trong giai đoạn đầu sự nghiệp solo, bộ phim mang đến cho khán giả một góc nhìn chân thực hơn bao giờ hết về Michael Jackson. Đây chính là nơi câu chuyện của ông bắt đầu.	https://image.tmdb.org/t/p/w500/sXP7VzpnHQIThf5v6b64XaczEK2.jpg	2026	0	PG-13	United States of America	Antoine Fuqua	127	8.6	\N	f	\N
145	Insidious Rewind	Đang cập nhật...	https://image.tmdb.org/t/p/w500/AeeAAx83NSPSqBO66hjbQrZGvFb.jpg	\N	1	P	United States of America	Robert Livings	79	\N	\N	f	\N
136	The Anacondas	Đang cập nhật...	https://image.tmdb.org/t/p/w500/yphysF14qWFvrIbFVg3vEnbudwT.jpg	2025	1	NR	United States of America	Marcel Walz	90	3.6	\N	f	\N
135	El vestido	Đang cập nhật...	https://image.tmdb.org/t/p/w500/2SoHOeFWgF4pP9yVlEch76ja7r5.jpg	2026	0	P	Spain	Jacob Santana	75	6	\N	f	\N
138	Ghost Soldier	Đang cập nhật...	https://image.tmdb.org/t/p/w500/8Y4oJ5iUs3hgPcDB3SIEmsNYjZk.jpg	2026	0	PG-13	United States of America	William Eubank	90	9	\N	f	\N
139	Điệp Vụ Đảo Phục Sinh	Ngay trước cuộc đảo chính Chile năm 1973, 2 đặc vụ CIA là Chris và Lee được cấp trên MJ điều từ Santiago đến đảo Phục Sinh. Giữa những pho tượng biểu tượng của hòn đảo, khi 2 cộng sự lâu năm phải vật lộn với quá khứ đen tối và những âm mưu hiện tại, mối gắn kết mới của Chris với 2 sinh viên nổi loạn lại đe dọa đẩy toàn bộ chuyến đi đến thiên đường xa xôi này chệch khỏi quỹ đạo.	https://image.tmdb.org/t/p/w500/dNJFRtVg3xLQ7dbNIQ55cmmIniD.jpg	2026	0	R	United Kingdom	Martin McDonagh	117	8.1	\N	f	\N
140	Lý Trí và Tình Cảm	Một câu chuyện duyên dáng, hóm hỉnh và đầy gần gũi về tình yêu, những lựa chọn của trái tim và tình chị em bền chặt. Giữa lý trí và cảm xúc, hai chị em học cách thấu hiểu bản thân cũng như điều họ thực sự mong muốn trong tình yêu.	https://image.tmdb.org/t/p/w500/czsyPHosFNbh4PPqXfqWu1aBXnA.jpg	2026	0	PG	United Kingdom	Georgia Oakley	132	7.3	\N	f	\N
141	Khả thể của tình yêu	Một công nhân bị sa thải và vợ tình cờ gặp một nữ đạo diễn phim tài liệu cùng chồng cô, rồi dần đối diện với những khát khao thầm kín. Một tác phẩm của Lee Chang Dong ("Burning").	https://image.tmdb.org/t/p/w500/7UAzxqezg5yvZyK3k62wOAzg0Zs.jpg	2026	0	R	South Korea	이창동	165	7.6	\N	f	\N
90	Hố Đen Tử Thần	Interstellar nói về chuyến hành trình đi tìm một hành tinh mới cho loài người trú ngụ khi mà Trái Đất dần dần không còn là nơi an toàn và sự sống thì đang chết dần với những dịch bệnh trên các loại cây lương thực, đe dọa đến sự tồn tại của loài người một cách mạnh mẽ. Chúng ta sẽ đi theo hành trình của phi hành đoàn gồm Copper, Amelia cùng các thành viên khác trong việc giải cứu các phi hành gia khác đã lên đường khám phá các hành tinh mới để tìm ra hành tinh mới cho loài người trú ngụ	https://image.tmdb.org/t/p/w500/if4TI9LbqNIrzkoOgWjX5PZYDYe.jpg	2014	0	PG-13	United Kingdom	Christopher Nolan	169	8.5	\N	f	\N
142	Savage Prey	Đang cập nhật...	https://image.tmdb.org/t/p/w500/sw51DrxbE1PuJxiqfl3dsZHA3tX.jpg	2026	0	P	United Kingdom	David Ryan Keith	90	10	\N	f	\N
143	Godzilla Minus One	Ở Nhật Bản thời hậu chiến, một cựu phi công chiến đấu bị sang chấn cùng người dân chiến đấu với con quái vật khổng lồ có thêm sức mạnh hạt nhân đang tấn công bờ biển của họ.	https://image.tmdb.org/t/p/w500/9TxEMYb893YGcTPDSkFdtdqzhcn.jpg	2023	0	PG-13	Japan	Takashi Yamazaki	125	7.6	\N	f	\N
144	Chồng Mây Tre	Ở rìa một ngôi làng ven biển, một nữ ngư dân hôi hám, độc thân và luôn bị hàng xóm chế giễu quyết định tự đặt làm cho mình một người chồng bằng mây tre. Nhưng trong thị trấn bảo thủ ấy, mối tình kỳ lạ của cô nhanh chóng thổi bùng làn sóng phẫn nộ, ghen tuông và hỗn loạn.	https://image.tmdb.org/t/p/w500/6FcBZOKvyrLCKGCyBG0ySCR4okt.jpg	2026	0	R	United Kingdom	Eleanor Wilson	105	7.6	\N	f	\N
137	Chàng Mèo Mang Mũ	Đang cập nhật...	https://image.tmdb.org/t/p/w500/jzQ6qAiEOxJNhnZDIBVB0JSSbaP.jpg	2026	1	PG	United Kingdom	Erica Rivinoja	108	7.2	\N	f	\N
111	Huyền Thoại Aang: Tiết Khí Sư Cuối Cùng	Bộ phim tập trung vào giai đoạn hậu chiến tranh, khi thế giới đang trong quá trình tái thiết và đối mặt với những mối đe dọa mới tinh vi hơn từ các tàn dư chính trị. Aang phải gánh vác trọng trách duy trì sự cân bằng giữa bốn quốc gia, đồng thời đối diện với những áp lực của một Thế Thần trưởng thành. Phim hứa hẹn sẽ khai thác sâu hơn về sức mạnh của Aang ở thời kỳ đỉnh cao và mối quan hệ bền chặt của nhóm bạn sau nhiều năm gắn bó.	https://image.tmdb.org/t/p/w500/gf7EeEQe22Zu1u55wRT8EAnav93.jpg	2026	0	PG	United States of America	Lauren Montgomery	99	9	\N	f	\N
134	மூக்குத்தி அம்மன் 2	Đang cập nhật...	https://image.tmdb.org/t/p/w500/dNNzsstJeQxnESyH0hZcLGblLMz.jpg	2026	0	NR	India	Sundar C	144	\N	\N	f	\N
149	Drummer Boy	Đang cập nhật...	https://image.tmdb.org/t/p/w500/bhjdgMm2fFrysSzVqv5RwRwIbVf.jpg	2026	1	PG-13	United States of America	Ben Smallbone	129	7.8	\N	f	\N
78	Thoát Khỏi Tận Thế	Mất trí nhớ và lạc lõng trên một con tàu vũ trụ, một phi hành gia khám phá ra rằng anh là hy vọng duy nhất của nhân loại trước bờ vực tuyệt chủng. Một liên minh bất ngờ được hình thành, nắm giữ vận mệnh của tất cả.	https://image.tmdb.org/t/p/w500/7NzV9SN5ocWzMrdQw9fFDgLYVJC.jpg	2026	0	PG-13	United States of America	Phil Lord	157	8.6	\N	f	\N
146	Phi Vụ Động Trời 2	Trong bộ phim "Zootopia 2 - Phi Vụ Động Trời 2" từ Walt Disney Animation Studios, hai thám tử Judy Hopps (lồng tiếng bởi Ginnifer Goodwin) và Nick Wilde (lồng tiếng bởi Jason Bateman) bước vào hành trình truy tìm một sinh vật bò sát bí ẩn vừa xuất hiện tại Zootopia và khiến cả vương quốc động vật bị đảo lộn. Để phá được vụ án, Judy và Nick buộc phải hoạt động bí mật tại những khu vực mới lạ của thành phố – nơi mối quan hệ đồng nghiệp của họ bị thử thách hơn bao giờ hết.	https://image.tmdb.org/t/p/w500/5wXpOF9WPUKliIzNBdAqwAStLHU.jpg	2025	0	PG	United States of America	Jared Bush	108	7.7	\N	f	\N
148	Ma Tù	Một tù nhân bí ẩn xuất hiện trong một nhà tù khét tiếng bạo lực nhất Indonesia, mang theo một thực thể siêu nhiên chỉ săn lùng những kẻ có năng lượng tiêu cực. Để sống sót, các tù nhân buộc phải cùng nhau làm việc thiện nhằm xóa bỏ bóng tối trong tâm hồn. Hoặc chết từng người một.	https://image.tmdb.org/t/p/w500/9qp7Dczia8dadV7bnZNuK0ar2yF.jpg	2026	0	NR	Indonesia	Joko Anwar	106	6.8	\N	f	https://www.youtube.com/watch?v=Bq4Cq1m5o7Y
147	余命一年、男をかう	Đang cập nhật...	https://image.tmdb.org/t/p/w500/lkEQXQ1YpMCzCrLOBxHLGdCHLVb.jpg	2026	1	PG-13	Japan	Hiroki Kazama	109	7.6	\N	f	\N
12	Kỵ Sĩ Bóng Đêm	Người Dơi bước vào giai đoạn cam go nhất trong cuộc chiến chống lại cái ác khi tên tội phạm bậc thầy The Joker xuất hiện. Các tay trùm thuê The Joker giết Người Dơi để trả thù cho chỗ tài sản phi pháp bị anh lật tẩy. Tiếp tay cho The Joker là toàn bộ tội phạm ở thành phố Gotham, những kẻ đang bị bộ ba Người Dơi - Trung úy Gordon - Luật sư Harvey Dent thu hẹp đất sống. Hàng loạt vụ tấn công xảy ra khiến Người Dơi lúng túng. Các quan chức bị sát hại, người dân không dám ra đường buổi tối vì sợ bị giết, mọi lối ra vào thành phố Gotham bị phong tỏa. Tất cả đều do một tay The Joker sắp đặt.	https://image.tmdb.org/t/p/w500/7EfSqviKvXwbiGhUjHyUBGVdoiW.jpg	2008	0	PG-13	United Kingdom	Christopher Nolan	152	8.5	\N	f	https://www.youtube.com/watch?v=EXeTwQWrcwY
125	Phi Công Siêu Đẳng: Maverick	Sau hơn 30 năm phụng sự với tư cách phi công hàng đầu của hải quân, Pete “Maverick” Mitchell giờ đang làm việc mình yêu thích: bứt phá giới hạn trong vai trò một phi công thử nghiệm dũng cảm. Tuy nhiên, Maverick phải đối đầu với bóng ma quá khứ khi anh trở lại TOPGUN để đào tạo một nhóm học viên ưu tú và đối mặt với Trung úy Bradshaw, con trai của phi công yểm trợ cũ "Goose". Sự cạnh tranh gay gắt bùng nổ khi các phi công chuẩn bị cho một nhiệm vụ chuyên biệt đòi hỏi sự hy sinh tột bậc từ những người được chọn bay.	https://image.tmdb.org/t/p/w500/yuY9mNG8EgYBwDZKH4RFJHRoAUp.jpg	2022	0	PG-13	United States of America	Joseph Kosinski	131	8.2	\N	f	\N
150	Ma Pháp Thiếu Nữ Madoka Magica: Walpurgisnacht Trỗi Dậy	Sau các sự kiện của Rebellion, thế giới dường như đang ở trạng thái cân bằng — nhưng sự bình yên đó rất mong manh. Khi một mối đe dọa mới liên quan đến Walpurgisnacht xuất hiện, Homura Akemi buộc phải đối mặt với hậu quả của những lựa chọn của mình và tự hỏi bản thân sẵn sàng đi xa đến đâu để bảo vệ Madoka.	https://image.tmdb.org/t/p/w500/tc7wW6whJSvxM9f5RdqmQVpdl6n.jpg	2026	3	P	Japan	宮本幸裕	120	8	\N	f	https://www.youtube.com/watch?v=yBw-2rU6i7s
68	Hòn Đảo Quên Lãng	Trong đêm cuối cùng bên nhau, Jo và Raissa tình cờ phát hiện một cánh cổng bí ẩn đưa họ đến hòn đảo kỳ ảo Nakali – nơi tràn ngập những sinh vật thần thoại và phép thuật mà họ từng được nghe kể từ gia đình người Philippines của mình. Tại đây, có những sinh vật trở thành bạn đồng hành, nhưng cũng có những kẻ là mối đe dọa. Đồng hành cùng chú chó sói vụng về nhưng tốt bụng Raww và một nhóm bạn nhỏ nhưng “có võ”, Jo và Raissa phải đối mặt với The Dreaded Manananggal, sinh vật đáng sợ nhất trên đảo. Khi phát hiện rằng cái giá để trở về nhà chính là toàn bộ ký ức về tình bạn của mình, Jo và Raissa buộc phải chạy đua với thời gian để tìm cách rời khỏi hòn đảo trước khi họ quên mất nhau mãi mãi.	https://image.tmdb.org/t/p/w500/qgWcLlSXt8dWFjX4z01dUzXOkmt.jpg	2026	0	PG	United States of America	Januel Mercado	109	7.9	\N	f	\N
105	Nhà Tù Shawshank	Nhà tù Shawshank kể về Andrew, một nhân viên nhà băng, bị kết án chung thân sau khi giết vợ và nhân tình của cô. Anh một mực cho rằng mình bị oan. Andy bị đưa tới nhà tù Shawshank. Tại đây, thế giới ngầm của các phạm nhân, sự hà khắc của hệ thống quản giáo xung đột và giành nhau quyền thống trị. Chỉ có các phạm nhân trung lập là bị kẹt ở giữa và có thể bỏ mạng. Làm quen với tay ‘quản lý chợ đen’ Redding, Andy dần thích nghi với cuộc sống tại Shawshank. Song, kế hoạch lớn hơn việc tồn tại ở nhà tù này đang được anh suy tính. Qua con mắt và lời kể của Redding, cuộc vượt ngục vĩ đại này được kể tuần tự cùng một kết thúc bất ngờ	https://image.tmdb.org/t/p/w500/zLyG4nquaaZKCA3CJdQCEzTwN1R.jpg	1994	0	R	United States of America	Frank Darabont	142	8.7	\N	f	\N
96	Cô Dâu Ma	Câu chuyện là bộ phim hoạt hình lãng mạn hài hước: Victor – con trai một gia đình bán cá sắp làm đám cưới với Victoria – con gái của một gia đình quý tộc danh giá đang đến hồi khánh kiệt. Sau buổi “thực tập” cử hành hôn lễ bất thành, Victor đã một mình đi ra cánh rừng hoang vắng để tập dợt vai trò chú rể. Sau khi đọc xong lời nguyền, anh chàng Victor đã vô tình đeo chiếc nhẫn cưới vào một cành cây có hình dạng ngón tay ở một bìa rừng và đọc to lời thề vợ chồng. Không ngờ cành cây đó lại chính là ngón tay của một xác cô gái bị mưu sát đã lâu. Và như một câu chuyện cười có thật, bây giờ xác chết đó nhờ lời thề của Victor mà trở thành người vợ chính thức của anh chàng. Liệu người và ma, trần thế và địa ngục, ở đâu Victor sẽ tìm được tình yêu?	https://image.tmdb.org/t/p/w500/joxBiYlVBe6FzlwkqCCKOnTkmYF.jpg	2005	0	PG	United Kingdom	Mike Johnson	77	7.6	\N	f	\N
120	Harry Potter và Hòn Đá Phù Thủy	Harry Potter và Hòn Đá Phù Thủy là bộ phim đầu tiên trong series phim “Harry Potter” được xây dựng dựa trên tiểu thuyết của nhà văn J.K.Rowling. Nhân vật chính của phim, Harry Potter - một cậu bé 11 tuổi sau khi mồ côi cha mẹ đã bị gửi đến nhà dì dượng của mình, gia đình Dursley. Tuy nhiên, cậu bé bị ngược đãi và không hề biết về thân phận thực sự của mình.  Vào sinh nhật thứ 11 của Harry, một người lai khổng lồ là Rubeus Hagrid đã đến tìm cậu bé để đưa cậu về trường Pháp Thuật Hogwarts. Lúc này, Harry mới biết được mình là phù thủy và một phần câu chuyện về cha mẹ mình, những người đã bị Voldemort giết hại. Cùng với trí thông minh và lòng dũng cảm, cậu bé đã cùng những người bạn của mình khám phá những điều bí mật nguy hiểm về thế giới của phép thuật...	https://image.tmdb.org/t/p/w500/xDdgZkQ5Q3Jtnc2IhgAGQlPPCij.jpg	2001	0	PG	United Kingdom	Chris Columbus	152	7.9	\N	f	\N
129	Vùng Đất Linh Hồn	Câu chuyện kể về cô bé bướng bỉnh Chihiro. Gia đình của Chihiro chuyển từ thành phố về quê sinh sống, và Chihiro chẳng thích thú tí nào với sự thay đổi này.  Bố của Chihiro là một tay lái xe tệ hại và có một trí nhớ "quá tồi", ông đã lái xe lạc đường đến một thành phố bị bỏ hoang, không bóng người. Bị cuốn hút bởi mùi vị thơm ngon của thức ăn, bố mẹ của Chihiro bắt đầu "thưởng thức", nhưng kết quả họ bị biến thành những con heo mập. Còn thành phố không người kia, sau khi trời tối, tất cả sống dậy, những bóng ma bắt đầu xuất hiện và hoạt động. Cô bé bướng bỉnh phải làm gì để cứu bố mẹ mình và thoát khỏi đây?	https://image.tmdb.org/t/p/w500/pNHppsjxGBcRUCFlXQh0briymTN.jpg	2001	6	PG	Japan	宮崎駿	135	8.5	\N	f	https://www.youtube.com/watch?v=ByXuk9QqQkk
154	Attack On Titan Mùa 4 Phần 3	Chứng kiến quê hương bị tàn phá, chàng thanh niên Eren Yeager quyết tâm chiến đấu với bọn Titan khổng lồ đang đe dọa hủy diệt loài người.	https://www.themoviedb.org/t/p/w1280/qDK2qEA5pfUK7Rog8urvgKuaXiP.jpg	2022	5	P	Nhật Bản	 Yuichiro Hayashi	110	8.7	\N	f	https://www.youtube.com/watch?v=EIVVnLlhzr0
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reviews (id, user_id, movie_id, rating, comment, created_at) FROM stdin;
3	1	152	5	Hay quá!	2026-11-24 10:08:53.686
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, username, email, password, role, created_at, deleted_at, is_deleted) FROM stdin;
1	TruongManh	truong@gmail.com	$2b$10$8FyVP0I7Y3yotmU7aR1fneAgSj52KI/sdyIpV07D17hRLqZWti2Fm	ADMIN	2026-11-14 13:10:24.847	\N	f
7	SinhVienHUST	sinhvien@gmail.com	$2b$10$pd3T03XYzc4E5cYfSUXTU.OOtYA6mmDuBxQsrbFFCmkNM0azkygy2	USER	2026-12-11 13:40:00.000	\N	f
\.


--
-- Name: episodes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.episodes_id_seq', 253, true);


--
-- Name: genres_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.genres_id_seq', 3, true);


--
-- Name: movies_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.movies_id_seq', 155, true);


--
-- Name: reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reviews_id_seq', 4, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 7, true);


--
-- Name: bookmarks bookmarks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_pkey PRIMARY KEY (user_id, movie_id);


--
-- Name: episodes episodes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.episodes
    ADD CONSTRAINT episodes_pkey PRIMARY KEY (id);


--
-- Name: genres genres_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.genres
    ADD CONSTRAINT genres_pkey PRIMARY KEY (id);


--
-- Name: movie_genres movie_genres_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movie_genres
    ADD CONSTRAINT movie_genres_pkey PRIMARY KEY (movie_id, genre_id);


--
-- Name: movies movies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movies
    ADD CONSTRAINT movies_pkey PRIMARY KEY (id);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: bookmarks bookmarks_movie_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_movie_id_fkey FOREIGN KEY (movie_id) REFERENCES public.movies(id) ON DELETE CASCADE;


--
-- Name: bookmarks bookmarks_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: episodes episodes_movie_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.episodes
    ADD CONSTRAINT episodes_movie_id_fkey FOREIGN KEY (movie_id) REFERENCES public.movies(id) ON DELETE CASCADE;


--
-- Name: movie_genres movie_genres_genre_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movie_genres
    ADD CONSTRAINT movie_genres_genre_id_fkey FOREIGN KEY (genre_id) REFERENCES public.genres(id) ON DELETE CASCADE;


--
-- Name: movie_genres movie_genres_movie_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movie_genres
    ADD CONSTRAINT movie_genres_movie_id_fkey FOREIGN KEY (movie_id) REFERENCES public.movies(id) ON DELETE CASCADE;


--
-- Name: reviews reviews_movie_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_movie_id_fkey FOREIGN KEY (movie_id) REFERENCES public.movies(id) ON DELETE CASCADE;


--
-- Name: reviews reviews_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict jClDEqurQJWA3GuVpcXQIbgcyloT5E4A4PRv2MsKMyqM3pIMJeFgy3hQNsFQZKI

