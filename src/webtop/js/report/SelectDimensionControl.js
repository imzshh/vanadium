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
        const {lang,multiple,dimension,value} = this.props;
        let dimensionName = '';
        if(dimension){
            const data = dimension['dimension_'+value];
            if(data){
                dimensionName = data.code || data.name
            }
        }
        const {modalVisible} = this.state;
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
        if(dimension && Object.keys(dimension).length){
            const data = dimension['dimension_'+value];
            if(!data){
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
        const {onChange,multiple,dimension,detailsDimensionRequest} = this.props;
        let id = values;
        if(!multiple){
            const {dimensionId} = values || {};
            id = dimensionId;
        }
        this.setState({
            modalVisible: false
        },() => {
            if(dimension && dimension["dimension_"+id]){
                detailsDimensionRequest && detailsDimensionRequest(id);
            }
        });
        onChange && onChange(id);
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