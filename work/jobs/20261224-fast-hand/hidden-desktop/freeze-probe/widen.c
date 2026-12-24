/* LD_PRELOAD: the thread "fast-hand-eye" waits FH_WIDEN_US before it takes PipeWire's loop lock.
 * Only when gst_mini_object_unref -> buffer_recycle asks for it (gstpipewiresrc.c:566..574): it then holds the pool's lock for that long: the
 * window of the freeze, a few microseconds wide by nature, becomes as wide as asked. Nothing else changes. */
#define _GNU_SOURCE
#include <dlfcn.h>
#include <execinfo.h>
#include <stdlib.h>
#include <string.h>
#include <sys/prctl.h>
#include <unistd.h>
void pw_thread_loop_lock(void *loop)
{
	static void (*real)(void *); static int us = -1; char name[16] = "";
	if (!real) real = dlsym(RTLD_NEXT, "pw_thread_loop_lock");
	if (!real) { void *l = dlopen("libpipewire-0.3.so.0", RTLD_NOW); real = dlsym(l, "pw_thread_loop_lock"); }
	if (us < 0) { const char *v = getenv("FH_WIDEN_US"); us = v ? atoi(v) : 20000; }
	prctl(PR_GET_NAME, name);
	if (us && !strncmp(name, "fast-hand-eye", 13)) {
		void *f[3]; Dl_info i;		/* us, buffer_recycle, its caller */
		if (backtrace(f, 3) == 3 && dladdr(f[2], &i) && i.dli_sname && !strcmp(i.dli_sname, "gst_mini_object_unref")) usleep(us);
	}
	real(loop);
}
