/**
 * Created by benyue.liu on 2016/8/17.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,message} from 'antd';

import SelectPointsForm from '../components/SelectPointsForm';
import NewAddImgBox from '../components/NewAddImgBox';
import NewAddChartBox from '../components/NewAddChartBox';

class NewAddPointChartBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointsVisible: false,
            addImgCount: false,
            points: []
        }
    }

    render(){
        const {lang,partId} = this.props;
        const {pointsVisible,addImgCount,points} = this.state;
        let addImgHtml = '',addChartHtml = [];
        if(addImgCount){
            addImgHtml = <NewAddImgBox />;
        }
        if(points && points.length){
            points.forEach(point => {
                addChartHtml.push(<NewAddChartBox key={point.key} />);
            });
        }
        const canvasStyle = {
            width: 'calc(100vw - 220px)',
            height: 'calc(100vh - 165px)'
        };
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
                                      onSelect={this.handleSelectedDimensions.bind(this)}></SelectPointsForm>
                </div>
                <div className="v-pointchart-content-chart" onDrop={this.handleDrop.bind(this)} onDragOver={this.handleDragOver.bind(this)}>
                    {addImgHtml}
                    {addChartHtml}
                </div>
            </div>
        )
    }

    handleDrop(e){
        e = e || window.event;
        console.log(6666,this);
    }

    handleDragOver(e){
        e = e || window.event;
        e.preventDefault();
        return true;
    }

    handleAddDimensionClick(){
        this.setState({
            pointsVisible: true
        });
    }

    handleAddImgClick(){
        this.setState({
            addImgCount: true
        });
    }

    handleAddLineClick(){

    }

    handleAddNoteClick(){

    }

    handleSelectedDimensions(keys){
        this.setState({
            points: keys
        });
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