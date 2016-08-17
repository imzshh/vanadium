/**
 * Created by benyue.liu on 2016/8/17.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,message} from 'antd';

import SelectPointsForm from '../components/SelectPointsForm';

class NewAddPointChartBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointsVisible: false
        }
    }

    render(){
        const {lang,partId} = this.props;
        const {pointsVisible} = this.state;
        return (
            <div>
                <div className='v-pointchart-content-top-tool'>
                    <div className='v-toolbar'>
                        <Button onClick={this.handleAddDimensionClick.bind(this)}>{lang.addPoints}</Button>
                        <Button onClick={this.handleAddImgClick.bind(this)}>{lang.addImg}</Button>
                        <Button onClick={this.handleAddLineClick.bind(this)}>{lang.addLine}</Button>
                        <Button onClick={this.handleAddNoteClick.bind(this)}>{lang.addNote}</Button>
                    </div>
                    <SelectPointsForm pointsVisible={pointsVisible} lang={lang} onDisplay={this.handleShowOrHideDimensionModal.bind(this)} partId={partId}
                                      onSelectRow={this.handleSelectedDimensions.bind(this)}></SelectPointsForm>
                </div>
                <div className="v-pointchart-content-chart" onMouseMove={this.handleMouseOver.bind(this)}>

                </div>
            </div>
        )
    }

    handleMouseOver(e){
        e = e || window.event;
        if(e.pageX || e.pageY){
            console.log({x:e.pageX, y:e.pageY});
        }
    }

    handleAddDimensionClick(){
        this.setState({
            pointsVisible: true
        });
    }

    handleAddImgClick(){

    }

    handleAddLineClick(){

    }

    handleAddNoteClick(){

    }

    handleSelectedDimensions(){

    }

    handleShowOrHideDimensionModal(visible){
        this.setState({
            pointsVisible: visible
        });
    }
}

export default reduxUtility.connectComponent({
    component: NewAddPointChartBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});