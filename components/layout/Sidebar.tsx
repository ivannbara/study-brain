'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Settings, Layers, Library } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'Library', href: '/library', icon: Library },
    { label: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 h-full w-64 border-r border-gray-200 bg-white p-6 flex flex-col z-50">
            <div className="flex items-center gap-3 mb-10 px-2">
                <div className="p-2 bg-sky-500 rounded-lg">
                    <Layers className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-800">
                    StudyBrain
                </h1>
            </div>

            <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                    return (
                        <Link key={item.href} href={item.href} className="block">
                            <div
                                className={cn(
                                    'flex items-center gap-3 px-4 py-3 rounded-xl transition-colors duration-200',
                                    isActive
                                        ? 'bg-sky-50 text-sky-600 font-medium'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                                )}
                            >
                                <item.icon className={cn("w-5 h-5", isActive && "stroke-[2.5px]")} />
                                <span>{item.label}</span>
                            </div>
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto pt-6 border-t border-gray-200">
                <div className="px-4 py-3 rounded-xl bg-sky-500 text-white">
                    <p className="text-sm font-medium mb-1">Study Streak</p>
                    <div className="flex items-end gap-1">
                        <span className="text-2xl font-bold">4</span>
                        <span className="text-xs mb-1 opacity-80">days</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
