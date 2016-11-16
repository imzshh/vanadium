/**
 * Created by benyue.liu on 2016/11/2.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Button,Form,Input,message} from 'antd';
import ChartDescriptionBox from './ChartDescriptionBox';
class ViewBigChartModal extends Component {

    render(){
        const {lang,visible,data} = this.props;
        if(!data){
            return null;
        }
        const {metricSet,chartSet} = data;
        let display = 'none';
        if(visible){
            display = 'block';
        }
        const style = {
            width: "500px",
            height: "400px",
        };
        const setting = Object.assign({},chartSet,{tooltip: true});
        return (
            <div className="v-modal-mask" onClick={this.handleCancel.bind(this)} style={{display:display}}>
                <div className="v-modal-content">
                    <ChartDescriptionBox style={style} data={metricSet} chartSet={setting} animation={false}/>
                </div>
            </div>
        )
    }

    handleCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: ViewBigChartModal,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError',
    ]
});