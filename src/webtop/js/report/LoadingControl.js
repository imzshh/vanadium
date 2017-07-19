/**
 * Created by benyue.liu on 2017/5/8.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Spin} from 'antd';

class LoadingControl extends Component {

    render(){
        const {lang,isLoading,title,isOpacity,style} = this.props;
        if(!isLoading){
            return null;
        }
        let loadingClassName = 'v-report-loading';
        if(isOpacity){
            loadingClassName = 'v-report-loading v-transparent';
        }
        return (
            <div className={loadingClassName} style={style}>
                <div className="v-report-loading-content">
                    <Spin /> {title || lang.loading}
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