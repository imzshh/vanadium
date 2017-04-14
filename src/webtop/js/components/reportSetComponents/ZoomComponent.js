/**
 * Created by benyue.liu on 2017/4/14.
 */
import React, {Component, PropTypes} from 'react';

class ZoomComponent extends Component {

    render() {
        const {style} = this.props;
        let defaultStyle = {};
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        return <ul className="v-report-zoom" style={defaultStyle}>
            <li className="v-zoom-nw-resize" onMouseDown={this.handleZoomComponent.bind(this,'nw')}/>
            <li className="v-zoom-n-resize" onMouseDown={this.handleZoomComponent.bind(this,'n')}/>
            <li className="v-zoom-ne-resize" onMouseDown={this.handleZoomComponent.bind(this,'ne')}/>
            <li className="v-zoom-w-resize" onMouseDown={this.handleZoomComponent.bind(this,'w')}/>
            <li className="v-zoom-e-resize" onMouseDown={this.handleZoomComponent.bind(this,'e')}/>
            <li className="v-zoom-sw-resize" onMouseDown={this.handleZoomComponent.bind(this,'sw')}/>
            <li className="v-zoom-s-resize" onMouseDown={this.handleZoomComponent.bind(this,'s')}/>
            <li className="v-zoom-se-resize" onMouseDown={this.handleZoomComponent.bind(this,'se')}/>
        </ul>
    }

    handleZoomComponent(type){
        const {onZoom,style} = this.props;
        onZoom && onZoom(type,style);
    }
}

module.exports = ZoomComponent;