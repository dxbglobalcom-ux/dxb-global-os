/* Sends what mutter 50.1 sends for a monitor stream with cursor-mode 2: whole pictures
 * (chunk->size = maxsize) and cursor-only buffers (chunk->size = 0, CORRUPTED).
 *   producer WIDTH HEIGHT HZ FULL_EVERY [CURSOR_AFTER_US]
 * FULL_EVERY n: every n-th buffer is a whole picture, the others are cursor-only; 1: whole pictures alone. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>
#include <spa/param/video/format-utils.h>
#include <spa/param/param.h>
#include <spa/buffer/meta.h>
#include <pipewire/pipewire.h>

static struct pw_main_loop *loop; static struct pw_stream *stream; static struct spa_source *timer;
static int W, H, HZ, EVERY; static unsigned long n, nfull, ncursor, nobuf; static int announced;

static void tick(void *d, uint64_t exp)
{
	struct pw_buffer *b; struct spa_data *sd; struct spa_meta_header *h; struct spa_meta_cursor *c;
	if (pw_stream_get_state(stream, NULL) != PW_STREAM_STATE_STREAMING) return;
	if (!(b = pw_stream_dequeue_buffer(stream))) { nobuf++; return; }
	sd = &b->buffer->datas[0];
	int full = (n % EVERY) == 0;
	if (full && sd->data) {
		memset(sd->data, (int)(nfull * 7), W * 4 * 8);
		sd->chunk->offset = 0; sd->chunk->stride = W * 4;
		sd->chunk->size = W * 4 * H; sd->chunk->flags = SPA_CHUNK_FLAG_NONE; nfull++;
	} else { sd->chunk->offset = 0; sd->chunk->stride = W * 4; sd->chunk->size = 0; sd->chunk->flags = SPA_CHUNK_FLAG_CORRUPTED; ncursor++; }
	if ((c = spa_buffer_find_meta_data(b->buffer, SPA_META_Cursor, sizeof(*c)))) { c->id = 1; c->position.x = n % W; c->position.y = n % H; c->bitmap_offset = 0; }
	if ((h = spa_buffer_find_meta_data(b->buffer, SPA_META_Header, sizeof(*h)))) {
		struct timespec ts; clock_gettime(CLOCK_MONOTONIC, &ts);
		h->pts = SPA_TIMESPEC_TO_NSEC(&ts); h->flags = 0; h->seq = n; h->dts_offset = 0; }
	n++;
	pw_stream_queue_buffer(stream, b);
	pw_stream_trigger_process(stream);
}
static void on_state(void *d, enum pw_stream_state o, enum pw_stream_state s, const char *e)
{
	fprintf(stderr, "producer: %s %s full=%lu cursor=%lu nobuf=%lu\n", pw_stream_state_as_string(s), e ? e : "", nfull, ncursor, nobuf);
	if ((s == PW_STREAM_STATE_PAUSED || s == PW_STREAM_STATE_STREAMING) && !announced) {
		announced = 1; printf("%u\n", pw_stream_get_node_id(stream)); fflush(stdout); }
	struct timespec v = { 0, s == PW_STREAM_STATE_STREAMING ? 1 : 0 }, i = { 0, s == PW_STREAM_STATE_STREAMING ? 1000000000L / HZ : 0 };
	pw_loop_update_timer(pw_main_loop_get_loop(loop), timer, &v, &i, false);
}
static void on_param(void *d, uint32_t id, const struct spa_pod *p)
{
	if (!p || id != SPA_PARAM_Format) return;
	uint8_t buf[1024]; struct spa_pod_builder b = SPA_POD_BUILDER_INIT(buf, sizeof buf); const struct spa_pod *ps[3];
	ps[0] = spa_pod_builder_add_object(&b, SPA_TYPE_OBJECT_ParamBuffers, SPA_PARAM_Buffers,
		SPA_PARAM_BUFFERS_buffers, SPA_POD_CHOICE_RANGE_Int(16, 2, 16), SPA_PARAM_BUFFERS_blocks, SPA_POD_Int(1),
		SPA_PARAM_BUFFERS_size, SPA_POD_Int(W * 4 * H), SPA_PARAM_BUFFERS_stride, SPA_POD_Int(W * 4),
		SPA_PARAM_BUFFERS_dataType, SPA_POD_CHOICE_FLAGS_Int(1 << SPA_DATA_MemFd));
	ps[1] = spa_pod_builder_add_object(&b, SPA_TYPE_OBJECT_ParamMeta, SPA_PARAM_Meta,
		SPA_PARAM_META_type, SPA_POD_Id(SPA_META_Header), SPA_PARAM_META_size, SPA_POD_Int(sizeof(struct spa_meta_header)));
	ps[2] = spa_pod_builder_add_object(&b, SPA_TYPE_OBJECT_ParamMeta, SPA_PARAM_Meta,
		SPA_PARAM_META_type, SPA_POD_Id(SPA_META_Cursor),
		SPA_PARAM_META_size, SPA_POD_Int(sizeof(struct spa_meta_cursor) + sizeof(struct spa_meta_bitmap) + 384 * 384 * 4));
	pw_stream_update_params(stream, ps, 3);
}
static const struct pw_stream_events ev = { PW_VERSION_STREAM_EVENTS, .state_changed = on_state, .param_changed = on_param };
int main(int c, char **v)
{
	W = atoi(v[1]); H = atoi(v[2]); HZ = atoi(v[3]); EVERY = atoi(v[4]);
	pw_init(&c, &v); loop = pw_main_loop_new(NULL);
	timer = pw_loop_add_timer(pw_main_loop_get_loop(loop), tick, NULL);
	stream = pw_stream_new_simple(pw_main_loop_get_loop(loop), "screen", pw_properties_new(PW_KEY_MEDIA_CLASS, "Video/Source", PW_KEY_NODE_NAME, "screen", NULL), &ev, NULL);
	uint8_t buf[1024]; struct spa_pod_builder b = SPA_POD_BUILDER_INIT(buf, sizeof buf);
	const struct spa_pod *p = spa_pod_builder_add_object(&b, SPA_TYPE_OBJECT_Format, SPA_PARAM_EnumFormat,
		SPA_FORMAT_mediaType, SPA_POD_Id(SPA_MEDIA_TYPE_video), SPA_FORMAT_mediaSubtype, SPA_POD_Id(SPA_MEDIA_SUBTYPE_raw),
		SPA_FORMAT_VIDEO_format, SPA_POD_Id(SPA_VIDEO_FORMAT_BGRx),
		SPA_FORMAT_VIDEO_size, SPA_POD_Rectangle(&SPA_RECTANGLE(W, H)),
		SPA_FORMAT_VIDEO_framerate, SPA_POD_Fraction(&SPA_FRACTION(0, 1)),
		SPA_FORMAT_VIDEO_maxFramerate, SPA_POD_CHOICE_RANGE_Fraction(&SPA_FRACTION(60, 1), &SPA_FRACTION(1, 1), &SPA_FRACTION(1000, 1)));
	pw_stream_connect(stream, PW_DIRECTION_OUTPUT, PW_ID_ANY, PW_STREAM_FLAG_DRIVER | PW_STREAM_FLAG_MAP_BUFFERS, &p, 1);
	pw_main_loop_run(loop); return 0;
}
