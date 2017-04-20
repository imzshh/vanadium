/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Card,message} from 'antd';

import SelectPointsModal from '../components/SelectPointsModal';

class SelectDimensionControl extends Component {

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
                <SelectPointsModal visible={modalVisible} onIsShowModal={this.handleHideModal.bind(this)}
                                   onSelectPoints={this.handleGetSelectedPoint.bind(this)}/>
                <Button style={{position: 'relative'}} onClick={this.handleShowModalClick.bind(this)}>
                    {lang.pointSelect}
                </Button>
            </div>
        )
    }

    handleHideModal(){
        this.setState({
            modalVisible: false
        });
    }

    handleShowModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    handleGetSelectedPoint(values){
        const {onChange} = this.props;
        onChange && onChange(values);
    }
}

export default reduxUtility.connectComponent({
    component: SelectDimensionControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});