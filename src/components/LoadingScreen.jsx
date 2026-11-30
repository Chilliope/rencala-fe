import Brand from './Brand.jsx';

export default function LoadingScreen() {
    return (
        <div className="grid min-h-screen place-items-center bg-canvas">
            <div className="flex flex-col items-center gap-5">
                <Brand />
                <div className="h-1.5 w-36 overflow-hidden rounded-full bg-line">
                    <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
                </div>
            </div>
        </div>
    );
}
