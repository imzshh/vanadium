/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Icon,message} from 'antd';

import SelectPointsModal from '../components/SelectPointsModal';

class SelectDimensionControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false,
            dimensionName: null
        }
    }

    render(){
        const {lang,multiple} = this.props;
        const {modalVisible,dimensionName} = this.state;
        let btnTitle = dimensionName || lang.pointSelect;
        return (
            <div>
                <SelectPointsModal visible={modalVisible} multiple={multiple} onIsShowModal={this.handleHideModal.bind(this)}
                                   onSelect={this.handleGetSelectedPoint.bind(this)}/>
                <Button style={{position: 'relative'}} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
                <span className="v-report-delete-btn" onClick={this.handleCancelDimensionId.bind(this)}><Icon type="close-circle-o" /></span>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.getDimensionDetails();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getDimensionDetails(){
        const {multiple,value,detailsDimensionRequest,dimension} = this.props;
        if(!value || multiple){
            return null;
        }
        if(dimension && dimension.count()){
            const data = dimension.getById(value);
            if(data){
                this.setState({
                    dimensionName: data.get('code') || data.get('name')
                });
            }else{
                detailsDimensionRequest && detailsDimensionRequest(value);
            }
        }else{
            detailsDimensionRequest && detailsDimensionRequest(value);
        }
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
        const {onChange,multiple} = this.props;
        let value = values,stateObj = {modalVisible: false};
        if(!multiple){
            const {dimensionId,dimensionName} = values || {};
            value = dimensionId;
            stateObj.dimensionName = dimensionName;
        }
        this.setState(stateObj);
        onChange && onChange(value);
    }

    handleCancelDimensionId(){
        const {onChange} = this.props;
        onChange && onChange('');
    }
}

export default reduxUtility.connectComponent({
    component: SelectDimensionControl,
    stateProps: [
        'lang',
        'dimension'
    ],
    actionProps: [
        'setError',
        'detailsDimensionRequest'
    ]
});