#include <stdlib.h>
// control: a pthread forks a child that sets PDEATHSIG=KILL and execs sleep; the thread then exits; the process lives.
#include <pthread.h>
#include <stdio.h>
#include <signal.h>
#include <unistd.h>
#include <sys/prctl.h>
#include <sys/syscall.h>
static pid_t child;
static void *t(void *a){ child=fork(); if(child==0){ prctl(PR_SET_PDEATHSIG,SIGKILL); execlp("sleep","sleep","4302.1",NULL); _exit(1);} printf("thread tid %ld forked child %d\n",(long)syscall(SYS_gettid),child); fflush(stdout); sleep(1); return NULL; }
int main(){ pthread_t th; pthread_create(&th,NULL,t,NULL); pthread_join(th,NULL); usleep(300000);
 char b[256]; snprintf(b,sizeof b,"grep State /proc/%d/status",child); printf("after creating thread exited: "); fflush(stdout); system(b);
 kill(child,SIGKILL); return 0; }
