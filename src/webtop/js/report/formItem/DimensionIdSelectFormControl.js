/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import {Button,Icon} from 'antd';

import SelectPointsModal from '../../components/SelectPointsModal';

class DimensionIdSelectFormControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false
        }
    }

    render(){
        const {lang,multiple,dimension,value,disabled} = this.props;
        let dimensionName = '';
        if(dimension){
            const data = dimension['dimension_'+value];
            if(data){
                dimensionName = data.code || data.name
            }
        }
        const {modalVisible} = this.state;
        let btnTitle = dimensionName || lang.pointSelect;
        let isShowDeleteBtn = false;
        if(multiple){
            value && value.length && (isShowDeleteBtn = true);
        }else {
            value && (isShowDeleteBtn = true);
        }
        return (
            <div className="v-display-inline">
                <SelectPointsModal visible={modalVisible} multiple={multiple} onCancel={this.handleHideModal.bind(this)}
                                   onSelect={this.handleSelectDimensionId.bind(this)}/>
                <Button style={{position: 'relative'}} disabled={disabled || false} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
                {
                    !disabled && <span className={isShowDeleteBtn ? "v-report-icon-btn" : "v-hide-div"} onClick={this.handleCancelDimensionId.bind(this)}>
                        <Icon type="close-circle-o" />
                    </span>
                }
            </div>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value,dimension,disabled} = this.props;
        const {modalVisible} = this.state;
        return nextProps.value != value || nextProps.disabled != disabled ||
            nextProps.dimension != dimension || nextState.modalVisible != modalVisible;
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
            if(!dimension['dimension_'+value]){
                detailsDimensionRequest(value);
            }
        }else{
            detailsDimensionRequest(value);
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

    handleSelectDimensionId(item){
        const {onChange,multiple,dimension,detailsDimensionRequest} = this.props;
        this.setState({
            modalVisible: false
        },() => {
            let values = item;
            if(!multiple){
                const {dimensionId} = item || {};
                values = dimensionId;
                if(!dimension || !dimension["dimension_"+dimensionId]){
                    detailsDimensionRequest(dimensionId);
                }
            }
            onChange && onChange(values);
        });
    }

    handleCancelDimensionId(){
        const {onChange} = this.props;
        onChange && onChange('');
    }
}

export default reduxUtility.connectComponent({
    component: DimensionIdSelectFormControl,
    stateProps: [
        'lang',
        'dimension'
    ],
    actionProps: [
        'setError',
        'detailsDimensionRequest'
    ]
});