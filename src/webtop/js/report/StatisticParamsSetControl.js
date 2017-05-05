/**
 * Created by benyue.liu on 2017/4/24.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Card,message} from 'antd';

import StatisticParamsModal from '../components/StatisticParamsModal';

class StatisticParamsSetControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false
        }
    }

    render(){
        const {lang,value} = this.props;
        const {modalVisible} = this.state;
        return (
            <div>
                <StatisticParamsModal data={value} visible={modalVisible}
                                      onChange={this.getFormData.bind(this)} onIsShowModal={this.handleHideModal.bind(this)}/>
                <Button style={{position: 'relative'}} onClick={this.handleShowModalClick.bind(this)}>
                    {lang.statisticParams}
                </Button>
            </div>
        )
    }

    handleHideModal(visible){
        this.setState({
            modalVisible: visible
        });
    }

    handleShowModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    getFormData(values){
        const {onChange} = this.props;
        onChange && onChange(values);
    }
}

export default reduxUtility.connectComponent({
    component: StatisticParamsSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});