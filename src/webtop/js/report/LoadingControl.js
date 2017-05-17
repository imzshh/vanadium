/**
 * Created by benyue.liu on 2017/5/8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Spin} from 'antd';

class LoadingControl extends Component {

    render(){
        const {lang,isLoading,title} = this.props;
        if(!isLoading){
            return null;
        }
        return (
            <div className='v-report-loading'>
                <div className="v-report-loading-content">
                    {title || lang.pleaseWaitLoadingData} <Spin />
                </div>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: LoadingControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});