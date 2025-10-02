"use client";

import { Calendar, Clock, Stethoscope, Users, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import WeekCalendar from '@/components/calendar/WeekCalendar';
import { CalendarScope } from '@/types/calendar';

const stats = [
  { name: 'Today\'s Appointments', value: '12', icon: Calendar, change: '+2', changeType: 'increase' },
  { name: 'Total Patients', value: '1,254', icon: Users, change: '+8%', changeType: 'increase' },
  { name: 'Available Slots', value: '4', icon: Clock, change: '2', changeType: 'decrease' },
  { name: 'Avg. Consultation', value: '15m', icon: Activity, change: '0%', changeType: 'neutral' },
];

export default function DoctorDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Welcome back, Dr. Smith</h2>
          <p className="text-muted-foreground">Here&apos;s what&apos;s happening with your practice today.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.name}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className={`text-xs ${stat.changeType === 'increase' ? 'text-green-600' : stat.changeType === 'decrease' ? 'text-red-600' : 'text-gray-500'}`}>
                {stat.change} {stat.changeType === 'increase' ? 'from yesterday' : stat.changeType === 'decrease' ? 'less than yesterday' : 'no change'}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Upcoming Appointments */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Your Week Schedule</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <WeekCalendar scope={CalendarScope.DOCTOR} includeUnavailable={true} />
          </CardContent>
        </Card>

        {/* Recent Patients */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Patients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-600">
                      {item === 1 ? 'JS' : item === 2 ? 'MP' : 'AL'}
                    </span>
                  </div>
                  <div className="ml-4">
                    <div className="font-medium text-gray-900">
                      {item === 1 ? 'John Smith' : item === 2 ? 'Maria Perez' : 'Alice Lee'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {item === 1 ? 'Last visit: 2 days ago' : item === 2 ? 'Last visit: 1 week ago' : 'Last visit: 2 weeks ago'}
                    </div>
                  </div>
                </div>
              ))}
              <div className="text-center">
                <a href="/doctor/patients" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                  View all patients
                  <span aria-hidden="true"> &rarr;</span>
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}