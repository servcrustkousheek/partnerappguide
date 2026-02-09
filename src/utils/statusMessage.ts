import { Alert, ToastAndroid, Platform } from 'react-native';

const showMessage = (title: string, message: string) => {
    if (Platform.OS === 'android') {
        ToastAndroid.show(`${title}: ${message}`, ToastAndroid.LONG);
    } else {
        Alert.alert(title, message);
    }
};

export const handleStatus = (
    status: number,
    backendMessage?: string
) => {
    const defaultMessage = backendMessage || 'Something went wrong';

    switch (status) {
        case 200:
        case 201:
            showMessage('Success', backendMessage || 'Request successful');
            break;

        case 400:
            showMessage('Bad Request', defaultMessage);
            break;

        case 401:
            showMessage('Unauthorized', 'Session expired. Please login again.');
            break;

        case 403:
            showMessage('Forbidden', 'You don’t have permission.');
            break;

        case 404:
            showMessage('Not Found', 'Resource not found.');
            break;

        case 408:
            showMessage('Timeout', 'Request timeout. Try again.');
            break;

        case 409:
            showMessage('Conflict', defaultMessage);
            break;

        case 422:
            showMessage('Validation Error', defaultMessage);
            break;

        case 429:
            showMessage('Too Many Requests', 'Please try again later.');
            break;

        case 500:
            showMessage('Server Error', 'Internal server error.');
            break;

        case 502:
            showMessage('Bad Gateway', 'Server unavailable.');
            break;

        case 503:
            showMessage('Service Unavailable', 'Service down.');
            break;

        case 504:
            showMessage('Gateway Timeout', 'Server timeout.');
            break;

        default:
            showMessage('Error', defaultMessage);
    }
};
