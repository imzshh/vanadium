/**
 * Created by benyue.liu on 2016/9/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class PersonalBasicInfoPage extends Component {

    render(){
        const {lang} = this.props;
        return (
            <div className='v-init-loading'>
                {lang.pleaseWaitLoadingData}
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: PersonalBasicInfoPage,
    stateProps: [
        'appState',
        'error',
        'groups',
        'lang',
        'userSettings',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listGroupsRequest',
        'loadAppInitialState',
    ]
});
